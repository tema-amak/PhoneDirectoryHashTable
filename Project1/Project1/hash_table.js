// HASH TABLE ALGORITHMS
// Both hash indexes are rebuilt from the same records array.

// Fixed hash table capacity.
const TABLE_SIZE = 67;

// Store all contact records.
let records = [];

// Assign a unique ID to each new contact.
let nextId = 1;


// NORMALIZE USERNAME

function clean(value) {
    return value.trim().toLowerCase();
}


// NORMALIZE PHONE NUMBER

function phoneClean(value) {
    return value.trim().replace(/[^\d+]/g, "");
}


// SELECT USERNAME OR PHONE KEY

function getKey(record, field) {

    if (field === "username") {
        return clean(record.username);
    }

    return phoneClean(record.phone);
}


// HASH FUNCTION
// Convert a username or phone number into a starting slot from 0 to 66.

function hash(value) {

    let result = 0;

    for (let i = 0; i < value.length; i++) {

        // Modulo division method: calculate the hash position.
        result = (result * 131 + value.charCodeAt(i)) % TABLE_SIZE;
    }

    return result;
}


// BUILD HASH TABLE
// Use linear probing to resolve collisions.

function buildTable(field) {

    // Create a hash table with 67 empty slots.
    const table = Array(TABLE_SIZE).fill(null);

    for (const record of records) {

        // Calculate the initial hash position of the contact.
        const home = hash(getKey(record, field));

        for (let step = 0; step < TABLE_SIZE; step++) {

            // Linear probing: handle collisions and repeated usernames.
            const slot = (home + step) % TABLE_SIZE;

            // Check whether the current slot is empty.
            if (table[slot] === null) {

                // Store the contact without overwriting existing records.
                table[slot] = record;

                break;
            }
        }
    }

    return table;
}


// SEARCH RECORDS

function findRecords(field, value) {

    let wanted;

    if (field === "username") {
        wanted = clean(value);
    } else {
        wanted = phoneClean(value);
    }

    // Build the selected hash index.
    const table = buildTable(field);

    // Calculate the starting search position.
    const home = hash(wanted);

    const matches = [];

    let probes = 0;

    // Perform the search using linear probing.
    for (let step = 0; step < TABLE_SIZE; step++) {

        const slot = (home + step) % TABLE_SIZE;

        // Calculate the search length by counting inspected slots.
        probes++;

        // Stop searching when an empty slot is found.
        if (table[slot] === null) break;

        // Collect all matching contacts, including repeated usernames.
        if (getKey(table[slot], field) === wanted) {

            matches.push({
                record: table[slot],
                slot: slot
            });
        }
    }

    // Return matching contacts and search information.
    return { matches, probes, home };
}


// FIND CONTACT BY UNIQUE ID

function findContact(id) {

    for (const record of records) {

        if (record.id === Number(id)) return record;
    }

    return undefined;
}


// PREVENT DUPLICATE PHONE NUMBERS

function phoneExists(phone, ignoredId) {

    for (const record of records) {

        // Prevent duplicate phone numbers, except for the contact being edited.
        if (phoneClean(record.phone) === phone &&
            record.id !== ignoredId) {

            return true;
        }
    }

    return false;
}


// REMOVE CONTACT

function removeContact(id) {

    const remaining = [];

    // Check every contact in the original records array.
    for (const record of records) {

        // Keep all contacts except the selected contact.
        if (record.id !== Number(id)) {

            remaining.push(record);
        }
    }

    // Replace the original array.
    records = remaining;
}


// TRACE INSERTION AND COLLISIONS
// Display each probing step in the developer console.

function traceInsertion(username) {

    // Normalize the username and calculate its starting position.
    const home = hash(clean(username));

    // Build the username hash table.
    const table = buildTable("username");

    let finalSlot = home;

    let probes = 0;

    // Store information about each collision.
    const collisionSteps = [];

    console.log("----- HASH TABLE INSERTION -----");
    console.log("Username:", username);
    console.log("Initial hash index:", home);

    // Search for an empty insertion position.
    for (let step = 0; step < TABLE_SIZE; step++) {

        // Calculate the next position using linear probing.
        finalSlot = (home + step) % TABLE_SIZE;

        // Count the number of inspected positions.
        probes++;

        // Check whether the current position is empty.
        if (table[finalSlot] === null) {

            console.log("Slot", finalSlot, "is EMPTY.");
            console.log("Available insertion slot found.");

            break;

        } else {

            // Store information about the occupied position.
            collisionSteps.push({

                slot: finalSlot,

                existingUsername: table[finalSlot].username,

                existingPhone: table[finalSlot].phone,

                status: "COLLISION"
            });

            console.log(
                "COLLISION at slot",
                finalSlot,
                "- checking next slot..."
            );
        }
    }

    // Display collision details in the developer console.
    console.log("Collision details:");

    console.table(collisionSteps);

    console.log("Final insertion slot:", finalSlot);

    console.log("Total probes:", probes);

    console.log("--------------------------------");

    // Return the available position and number of probes.
    return { finalSlot, probes };
}


// COUNT DISPLACED CONTACTS

function countDisplaced() {

    const table = buildTable("username");

    let collisions = 0;

    for (let slot = 0; slot < TABLE_SIZE; slot++) {

        const record = table[slot];

        // Count records whose final position differs from their initial position.
        if (record && hash(getKey(record, "username")) !== slot) {

            collisions++;
        }
    }

    return collisions;
}