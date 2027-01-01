// USER INTERFACE
// Connects buttons, forms and tables to the hash table and storage.

let editingId = null;
let selectedIndex = "username";
let searchHistory = [];
let activity = [];

function $(selector) {
    return document.querySelector(selector);
}

function safe(value) {
    return String(value).replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;",
        '"': "&quot;", "'": "&#39;"
    })[c]);
}


// CONTACT SEARCH

function searchButton() {

    // Read the selected search mode.
    const field = $('input[name="searchType"]:checked')?.value
        || $("#searchType")?.value || "username";

    const value = $("#searchInput").value.trim();

    // Check whether the user entered a search value.
    if (!value) {
        showMessage("Enter a username or phone number.", true);
        return;
    }

    // Search by username or phone number using hash_table.js.
    const result = findRecords(field, value);

    // Save the search length.
    searchHistory.push(result.probes);

    // Keep only the last 20 searches.
    searchHistory = searchHistory.slice(-20);

    // Check whether matching contacts were found.
    if (!result.matches.length) {
        $("#result").classList.remove("show");
        $("#noResult").classList.add("show");

        addActivity("No record found for " + value + ".", "red");

    } else {

        const first = result.matches[0].record;

        $("#result").classList.add("show");
        $("#noResult").classList.remove("show");

        $("#resultAvatar").textContent =
            first.username.slice(0, 2).toUpperCase();

        $("#resultName").textContent = result.matches.length === 1
            ? first.username + " - " + first.phone
            : result.matches.length + " records found for " + first.username;

        // Display all matching contacts.
        const details = [];

        for (const item of result.matches) {
            details.push(
                safe(item.record.phone) + " - " +
                safe(item.record.address) +
                " (slot " + item.slot + ")"
            );
        }

        $("#resultDetail").innerHTML = details.join("<br>");

        // Display the search length and starting slot.
        $("#resultProbes").textContent =
            result.probes + " probes; starting slot " + result.home;

        addActivity(
            "Found " + result.matches.length + " matching record(s).",
            "green"
        );
    }

    // Update statistics after searching.
    renderStats();
}


// INSERT CONTACT

function insertRecord(event) {

    // Prevent the page from reloading.
    event.preventDefault();

    const username = $("#username").value.trim();
    const phone = phoneClean($("#phone").value);
    const address = $("#address").value.trim();

    // Prevent insertion when required fields are empty.
    if (!username || !phone || !address) {
        return showMessage("Complete all fields first.", true);
    }

    // Phone numbers must be unique, but usernames can repeat.
    const duplicatePhone = phoneExists(phone, editingId);

    if (duplicatePhone) {
        return showMessage("This phone number already exists.", true);
    }

    // Modify an existing contact.
    if (editingId !== null) {

        const record = findContact(editingId);

        if (!record) {
            cancelEdit();
            return showMessage("The contact could not be found.", true);
        }

        const oldUsername = record.username;

        // Update the existing contact.
        Object.assign(record, { username, phone, address });

        editingId = null;

        $("#form").reset();
        $("#submitRecord").textContent = "Insert record";
        $("#cancelEdit").hidden = true;

        addActivity(
            "Updated " + oldUsername + " to " + username + ".",
            "green"
        );

        renderAll();

        showMessage("Contact updated successfully.");
        return;
    }

    // Prevent insertion when the hash table is full.
    if (records.length >= TABLE_SIZE) {
        return showMessage("The hash table is full.", true);
    }

    // Find the available insertion position and collision details.
    const result = traceInsertion(username);

    const finalSlot = result.finalSlot;
    const probes = result.probes;

    // Insert a new contact with a unique ID.
    records.push({
        id: nextId++,
        username,
        phone,
        address
    });

    // Clear the input fields.
    $("#form").reset();

    // Display insertion information in Recent activity.
    addActivity(
        username + " inserted at slot " + finalSlot +
        " after " + probes + " probe(s).",
        "green"
    );

    // Save the directory and update the interface.
    renderAll();

    showMessage("Contact added successfully.");
}


// EDIT CONTACT

function editRecord(id) {

    // Find the selected contact using its unique ID.
    const record = findContact(id);

    if (!record) return;

    editingId = record.id;

    // Fill the form with the existing information.
    $("#phone").value = record.phone;
    $("#username").value = record.username;
    $("#address").value = record.address;

    $("#submitRecord").textContent = "Update record";
    $("#cancelEdit").hidden = false;

    $("#add").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    $("#phone").focus();

    showMessage("Edit the contact, then click Update record.");
}


// CANCEL EDIT

function cancelEdit() {

    editingId = null;

    $("#form").reset();
    $("#submitRecord").textContent = "Insert record";
    $("#cancelEdit").hidden = true;
}


// LOAD DIRECTORY BUTTON

const fileInput = $("#file");
const importButton = $("#importNav");

if (fileInput && importButton) {

    // Open the file selection window.
    importButton.addEventListener("click", function () {
        fileInput.click();
    });

    // Detect the selected TXT or CSV file.
    fileInput.addEventListener("change", function (e) {

        const file = e.target.files[0];

        if (!file) return;

        try {

            // Send the selected file to storage.js.
            importFile(file);

        } catch (error) {

            console.error("Directory import failed:", error);

            showMessage(
                "Could not load the directory. Check the console.",
                true
            );

        } finally {

            // Allow the same file to be selected again.
            e.target.value = "";
        }
    });

} else {

    console.error(
        "Missing Load directory button or file input (#importNav / #file)."
    );
}


// CLEAR ALL CONTACTS

$("#clearNav")?.addEventListener("click", function () {

    // Ask for confirmation before deleting all records.
    if (confirm("Delete all contacts?")) {

        records = [];

        addActivity("All contacts deleted.", "red");

        renderAll();

        showMessage("Directory cleared.");
    }
});


// DELETE CONTACT

function deleteRecord(id) {

    const contact = findContact(id);

    if (!contact) return;

    // Remove the selected contact using its unique ID.
    removeContact(id);

    addActivity(
        "Deleted " + contact.username +
        " (" + contact.phone + ").",
        "red"
    );

    renderAll();

    showMessage("Contact deleted.");
}


// DISPLAY STATISTICS

function renderStats() {

    // Count contacts displaced from their initial hash positions.
    const collisions = countDisplaced();

    // Calculate the total number of search probes.
    let totalProbes = 0;

    for (const probes of searchHistory) {
        totalProbes += probes;
    }

    let average = 0;

    // Avoid division by zero.
    if (searchHistory.length > 0) {

        // Calculate the average search length.
        average = totalProbes / searchHistory.length;
    }

    // Display total contacts and occupied slots.
    $("#recordsCount").textContent = records.length;
    $("#occupied").textContent = records.length;

    // Calculate the load factor.
    $("#load").textContent =
        (records.length / TABLE_SIZE * 100).toFixed(1) + "%";

    $("#loadNote").textContent =
        records.length + " records currently stored";

    // Display the average search length.
    $("#avgProbes").textContent = average.toFixed(1);

    // Display the number of displaced records.
    $("#collisionCount").textContent = collisions;

    // Calculate the number of empty slots.
    $("#emptySlots").textContent =
        TABLE_SIZE - records.length;
}


// DISPLAY CONTACTS

function renderRecords() {

    const filter = clean($("#filter").value);

    // Create a separate array for displayed contacts.
    const shown = [];

    for (const r of records) {

        if (!filter ||
            clean(r.username).includes(filter) ||
            clean(r.phone).includes(filter) ||
            clean(r.address).includes(filter)) {

            shown.push(r);
        }
    }

    // Sort displayed contacts alphabetically.
    shown.sort(function (a, b) {
        return a.username.localeCompare(b.username);
    });

    $("#recordRows").innerHTML = shown.length

        ? shown.map(r => `
            <tr>
                <td>
                    <div class="user">
                        <span class="mini">
                            ${safe(r.username.slice(0, 2).toUpperCase())}
                        </span>
                        <strong>${safe(r.username)}</strong>
                    </div>
                </td>

                <td>${safe(r.phone)}</td>
                <td>${safe(r.address)}</td>

                <td>
                    <div class="actions">

                        <button class="row-btn"
                                data-find="${safe(r.username)}"
                                title="Find contact">
                            ⌕
                        </button>

                        <button class="row-btn"
                                data-edit="${r.id}"
                                title="Edit contact">
                            ✎
                        </button>

                        <button class="row-btn del"
                                data-delete="${r.id}"
                                title="Delete contact">
                            ×
                        </button>

                    </div>
                </td>
            </tr>
        `).join("")

        : `<tr>
            <td colspan="4" style="text-align:center;padding:24px">
                ${records.length
            ? "No records match this filter."
            : "Upload a TXT file to load contacts."}
            </td>
           </tr>`;
}


// DISPLAY HASH TABLE

function renderHashTable() {

    // Build the selected username or phone hash index.
    const table = buildTable(selectedIndex);

    const rows = [];
    const cells = [];

    // Display every slot in the hash table.
    for (let slot = 0; slot < table.length; slot++) {

        const record = table[slot];

        if (!record) {

            // Display an empty slot.
            rows.push(`
                <tr>
                    <td class="slot">${slot}</td>
                    <td><span class="state vacant">Empty</span></td>
                    <td>—</td>
                    <td>—</td>
                    <td>—</td>
                </tr>
            `);

            cells.push(`
                <button class="slot-cell" data-slot="${slot}">
                    <span class="slot-num">${slot}</span>
                    <span class="slot-key">empty</span>
                </button>
            `);

        } else {

            // Calculate the original hash position.
            const key = getKey(record, selectedIndex);
            const home = hash(key);

            rows.push(`
                <tr>
                    <td class="slot">${slot}</td>
                    <td><span class="state occupied">Occupied</span></td>
                    <td>${safe(key)}</td>
                    <td>${safe(record.username)}</td>
                    <td>${safe(record.phone)}</td>
                </tr>
            `);

            // Highlight displaced records as collisions.
            cells.push(`
                <button
                    class="slot-cell occupied ${home !== slot ? "collision" : ""}"
                    data-slot="${slot}"
                    data-home="${home}">

                    <span class="slot-num">${slot}</span>
                    <span class="slot-key">${safe(key)}</span>

                </button>
            `);
        }
    }

    // Display the hash table and its visual representation.
    $("#hashRows").innerHTML = rows.join("");
    $("#slotMap").innerHTML = cells.join("");
}


// RECENT ACTIVITY

function renderActivity() {

    $("#activity").innerHTML = activity.length

        ? activity.map(item => `
            <div class="activity-item">

                <span class="activity-dot ${item.tone}"></span>

                <div class="activity-copy">
                    <p>${safe(item.message)}</p>
                    <time>${item.time}</time>
                </div>

            </div>
        `).join("")

        : `<div class="activity-item">
            <p>No activity yet. Upload your TXT file to begin.</p>
           </div>`;
}


function addActivity(message, tone = "") {

    // Add a new activity message.
    activity.unshift({

        message,
        tone,

        time: new Date().toLocaleTimeString([], {

            hour: "2-digit",
            minute: "2-digit"

        })
    });

    // Keep only the five most recent operations.
    activity = activity.slice(0, 5);

    renderActivity();
}


// UPDATE THE COMPLETE INTERFACE

function renderAll() {

    saveDirectory();
    renderStats();
    renderRecords();
    renderHashTable();
    renderActivity();
}


// VISUALIZE LINEAR PROBING

function highlightProbePath(home, target) {

    // Remove previous highlighting.
    document.querySelectorAll(".slot-cell").forEach(function (cell) {

        cell.classList.remove("active", "probe-path");
    });

    for (let step = 0; step < TABLE_SIZE; step++) {

        // Calculate the next position using linear probing.
        const slot = (home + step) % TABLE_SIZE;

        const cell = document.querySelector(
            '.slot-cell[data-slot="' + slot + '"]'
        );

        // Highlight the probing path.
        if (cell) {

            cell.classList.add(
                slot === target ? "active" : "probe-path"
            );
        }

        // Stop when the final position is reached.
        if (slot === target) break;
    }
}


// DISPLAY NOTIFICATION

function showMessage(message, error = false) {

    const box = $("#toast");

    box.textContent = message;

    box.className = "toast show" + (error ? " error" : "");

    clearTimeout(showMessage.timer);

    // Hide the message after three seconds.
    showMessage.timer = setTimeout(function () {

        box.classList.remove("show");

    }, 3000);
}


// BUTTON EVENTS

// Search when the Search button is clicked.
$("#searchBtn")?.addEventListener("click", searchButton);


// Search when Enter is pressed.
$("#searchInput")?.addEventListener("keydown", function (e) {

    if (e.key === "Enter") {

        searchButton();
    }
});


// Insert or update a contact when submitting the form.
$("#form")?.addEventListener("submit", insertRecord);


// Cancel editing.
$("#cancelEdit")?.addEventListener("click", cancelEdit);


// Filter the displayed contacts.
$("#filter")?.addEventListener("input", renderRecords);


// Clear the filter.
$("#clearFilter")?.addEventListener("click", function () {

    $("#filter").value = "";

    renderRecords();
});


// CONTACT ACTION BUTTONS

$("#recordRows")?.addEventListener("click", function (e) {

    const del = e.target.closest("[data-delete]");
    const edit = e.target.closest("[data-edit]");
    const find = e.target.closest("[data-find]");

    // Delete the selected contact.
    if (del) {

        deleteRecord(del.dataset.delete);
    }

    // Edit the selected contact.
    if (edit) {

        editRecord(edit.dataset.edit);
    }

    // Search for the selected contact.
    if (find) {

        const usernameOption =
            $('input[name="searchType"][value="username"]');

        if (usernameOption) {

            usernameOption.checked = true;

        } else if ($("#searchType")) {

            $("#searchType").value = "username";
        }

        $("#searchInput").value = find.dataset.find;

        searchButton();
    }
});


// SWITCH BETWEEN USERNAME AND PHONE INDEXES

document.querySelectorAll(".tab").forEach(function (button) {

    button.addEventListener("click", function () {

        document.querySelectorAll(".tab").forEach(function (tab) {

            tab.classList.remove("active");
        });

        button.classList.add("active");

        // Select the hash index.
        selectedIndex = button.dataset.index;

        renderHashTable();
    });
});


// INSPECT THE PROBE PATH

$("#slotMap")?.addEventListener("click", function (e) {

    const cell = e.target.closest(".slot-cell");

    if (cell && cell.classList.contains("occupied")) {

        highlightProbePath(

            Number(cell.dataset.home),

            Number(cell.dataset.slot)
        );
    }
});


// SIDEBAR NAVIGATION

document.querySelectorAll("[data-go]").forEach(function (button) {

    button.addEventListener("click", function () {

        document.getElementById(button.dataset.go)
            .scrollIntoView({ behavior: "smooth" });
    });
});


// ADD CONTACT BUTTON

$("#addJump")?.addEventListener("click", function () {

    $("#add").scrollIntoView({

        behavior: "smooth",
        block: "center"
    });

    $("#phone").focus();
});


// SAVE DIRECTORY BUTTON

$("#saveDirectory")?.addEventListener("click", function () {

    saveDirectory();

    showMessage("Directory saved successfully!");
});


// EXPORT CONTACTS TO CSV

$("#exportCsv")?.addEventListener("click", function () {

    exportCSV();
});


// EXPORT HASH TABLE REPORT

$("#reportNav")?.addEventListener("click", function () {

    exportReport();
});


// START THE APPLICATION

// Restore previously saved contacts.
loadDirectory();

// Display all contacts, statistics and hash tables.
renderAll();