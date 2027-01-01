B

function saveDirectory() {
    localStorage.setItem(
        "phoneDirectory",
        JSON.stringify(records)
    );

    localStorage.setItem("nextId", nextId);
}

// LOAD DIRECTORY
// Restore the saved contacts when the application opens.

function loadDirectory() {
    //Retrieves the information previously saved under the name "phoneDirectory".
    const saved = localStorage.getItem("phoneDirectory");
    // If there is no saved data, return early.
    if (!saved) return;
    // Convert the saved text into JavaScript objects
    try {
        const savedRecords = JSON.parse(saved); 
        // If the parsed data is not an array, return early.
        if (Array.isArray(savedRecords)) {
            records = savedRecords;
            // Retrieves the previously saved ID.
            nextId = Number(localStorage.getItem("nextId")) || 1;

            // Keep the next ID higher than every ID already in the directory.
            for (const record of records) {
                if (record.id >= nextId) nextId = record.id + 1;
            }
        } 
        // If the parsed data is not an array, show an error message.
    } catch (error) {
        console.error("Saved directory could not be read:", error);
        records = [];
        nextId = 1;
    }
}


// IMPORT TXT OR CSV FILE
// TXT format: username|phone|address
// CSV format: phone,username,address

function importFile(file) {
    const reader = new FileReader();
    reader.onload = function () {
        const lines = String(reader.result) // get the file content as string
            .split(/\r?\n/) // split the string into lines
            .filter(line => line.trim()); // remove empty lines
        // create an array to hold the imported records
        const imported = [];
        const isCSV = file.name.toLowerCase().endsWith(".csv");
        // loop through each line of the file
        for (let index = 0; index < lines.length; index++) { 
            // split the line into parts based on the file format
            const parts = lines[index].split(isCSV ? "," : "|");
            for (let i = 0; i < parts.length; i++) {
                parts[i] = parts[i].trim();
            }
            // skip the header line if it's a CSV file
            if (index === 0 && parts[0].toLowerCase() === "phone") continue;
            // skip lines that don't have exactly 3 parts
            if (parts.length !== 3) continue;
            // assign the parts to variables based on the file format
            let username, phone;
            if (isCSV) {
                phone = phoneClean(parts[0]);
                username = parts[1];
            } else {
                username = parts[0];
                phone = phoneClean(parts[1]);
            }
            const address = parts[2];
            // reject records with empty username or phone
            if (!username || !phone || !address) continue;
            // reject records with duplicate username or phone
            let duplicate = false;
            for (const record of imported) {
                if (record.phone === phone) {
                    duplicate = true;
                    break;
                }
            }
            if (duplicate) continue;
            // create a new record object with a unique ID and the imported data
            imported.push({ id: nextId++, username, phone, address });
        }
        // Check whether any valid contacts were imported
        if (imported.length === 0) {
            showMessage("No valid records found. Check the file format.", true);
            return;
        }
        // check the hash table capacity and warn the user if it is too small for the imported records
        if (imported.length > TABLE_SIZE) {
            showMessage("The file contains too many records.", true);
            return;
        }
        // replace the existing records with the imported records and save them to local storage
        records = imported;
        //Display and save the imported contacts
        addActivity(
            "Loaded " + records.length + " records from " + file.name + ".",
            "green"
        );
        // Do not reload localStorage here: it would overwrite the newly imported records.
        renderAll();
        showMessage(records.length + " records imported successfully.");
    };
    // handle errors that occur while reading the file
    reader.onerror = function () {
        showMessage("Could not read the selected file.", true);
    };
    // read the file as text
    reader.readAsText(file);
}


// EXPORT FILES
// download the records as a text file in either TXT or CSV format.
function downloadFile(name, content, type) {
    const link = document.createElement("a");
    const url = URL.createObjectURL(new Blob([content], { type }));

    link.href = url;
    link.download = name;
    link.click();

    URL.revokeObjectURL(url);
}
// Export the records as a TXT file
function exportCSV() {
    const lines = ["phone,username,address"];

    for (const r of records) {
        lines.push([r.phone, r.username, r.address].join(","));
    }

    downloadFile("phone_directory.csv", lines.join("\n"), "text/csv");
}

function exportReport() {
    const lines = [
        "PHONE DIRECTORY HASH TABLE REPORT",
        "Capacity: " + TABLE_SIZE,
        "Collision handling: Linear probing",
        ""
    ];

    for (const r of records) {
        lines.push(r.username + " | " + r.phone + " | " + r.address);
    }

    const table = buildTable("username");

    lines.push("", "SLOT | STATUS | USERNAME");

    for (let i = 0; i < table.length; i++) {
        const r = table[i];
        if (r) {
            lines.push(i + " | Occupied | " + r.username);
        } else {
            lines.push(i + " | Empty | -");
        }
    }

    downloadFile("hash_table_report.txt", lines.join("\n"), "text/plain");
}


