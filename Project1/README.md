# Phone Directory Using Hash Tables

A browser-based phone directory that makes hash table behaviour visible. Manage contact records, search through two synchronized indexes, and inspect how collisions are resolved through linear probing — all from a single interactive dashboard.

**HTML · CSS · JavaScript · Browser Local Storage · Data Structures**

![Phone Directory control center showing 30 imported records and live hash table statistics](screenshots/dashboard.webp)

## Overview

This course design project applies hash table algorithms to a practical contact management problem. It maintains a shared set of contact records and constructs separate hash indexes for usernames and phone numbers. The interface connects each operation to the underlying data structure, showing occupied slots, displaced records, probe paths and search statistics.

## Features

- **Contact management:** Import TXT or CSV data, insert, edit, delete, sort and filter contacts.
- **Dual-key retrieval:** Search by username or phone number; return all matching contacts when a username is repeated.
- **Linear probing:** Resolve occupied hash slots without overwriting existing records.
- **Interactive hash table inspector:** Switch indexes, distinguish occupied and displaced slots, and explore individual probing paths.
- **Live statistics:** View record count, capacity, load factor, average search length, displaced records and remaining slots.
- **Data integrity:** Reject duplicate phone numbers, incomplete input and insertion beyond table capacity.
- **Local persistence:** Save and restore directory data using browser local storage and export records or hash table reports.
- **Activity tracking:** Inspect recent import, search, insertion and deletion operations.

## Quick Start

No application server, database, package manager or additional dependencies are required.

1. Download the repository ZIP from GitHub or clone it using Fork.
2. Open [`Project1/Project1/index.html`](Project1/Project1/index.html) in a local web browser.
3. Select **Load directory** and choose the sample TXT or CSV file from [`Project1/Project1/res/`](Project1/Project1/res/).
4. Search for a contact, insert a record or open the hash table inspector.

The solution can also be opened in Microsoft Visual Studio using [`Project1/Project1.slnx`](Project1/Project1.slnx). The static web application runs directly in a browser; Visual Studio is optional for browsing the source.

## How It Works

Each contact contains a unique ID, username, phone number and address. The username and phone indexes are built from the same record collection. Usernames are normalized before hashing, and phone numbers are stored as strings to preserve leading zeros.

| Algorithm | Implementation |
| --- | --- |
| Hash table capacity | 67 slots per index |
| Hashing | Character-based polynomial accumulation using modulo division |
| Collision resolution | Open addressing with linear probing |
| Search | Sequential examination of the probing sequence |
| Duplicate handling | Repeated usernames allowed; phone numbers must be unique |
| Deletion | Remove record by unique ID, then rebuild the indexes |

The hash function processes each character of a normalized key:

```text
h = (h × 131 + characterCode) mod 67
```

When the initial position is occupied, linear probing checks successive slots, wrapping around at the end of the table:

```text
slot = (home + step) mod 67
```

Searching follows the same sequence, collects every matching record, and stops when an empty slot is found or all 67 slots have been inspected. Each inspected slot contributes to the probe count. Rebuilding the indexes after deletion avoids gaps that would otherwise break probing sequences.

### Two synchronized indexes

**Username index**

![Username index showing occupied, empty and displaced hash slots](screenshots/username-index.webp)

**Phone number index**

![Phone number index showing the same records stored using phone number keys](screenshots/phone-index.webp)

### Collision resolution

The inspector highlights the probing path for displaced records. In the example below, inserting another contact named Fadi places the new record in slot 10 rather than overwriting the record at slot 1.

![Linear probing path from the original Fadi record to the new insertion position](screenshots/collision-probing.webp)

### Searching by either key

A repeated username search returns both Fadi records, together with their individual contact information and occupied slots.

![Repeated username search returning two matches in 11 probes](screenshots/username-search.webp)

Searching by phone number returns a specific contact and displays the number of inspected slots.

![Phone number search returning one matching record in 24 probes](screenshots/phone-search.webp)

## Demonstration Results

The initial dataset contains 30 records. After inserting an additional contact with a repeated username and performing two searches, the dashboard displays the following recorded values:

| Metric | Initial dataset | After insertion and searches |
| --- | ---: | ---: |
| Stored records | 30 | 31 |
| Capacity | 67 | 67 |
| Load factor | 44.8% | 46.3% |
| Displaced records | 12 | 13 |
| Empty slots | 37 | 36 |
| Average search length | 0.0 | 17.5 |

![Dashboard statistics after insertion and two searches](screenshots/statistics.webp)

The displayed average search length is calculated from the recent probe counts. It measures hash table slot inspections, not total application execution time.

<details>
<summary>Additional interface views</summary>

### Contact directory

![Contact directory with individual search, edit and delete controls](screenshots/contact-directory.webp)

### Recent activity

![Activity log of directory operations](screenshots/recent-activity.webp)

</details>

## Project Structure

```text
PhoneDirectoryHashTable/
├── Project1/
│   ├── Project1.slnx
│   └── Project1/
│       ├── index.html
│       ├── style.css
│       ├── script.js
│       ├── hash_table.js
│       ├── storage.js
│       └── res/
├── screenshots/
└── README.md
```

| Source file | Responsibility |
| --- | --- |
| `index.html` | Interface structure and application controls |
| `style.css` | Application appearance and visual layout |
| `script.js` | User interactions, contact operations and dashboard updates |
| `hash_table.js` | Hash calculation, construction, linear probing and retrieval |
| `storage.js` | File import/export and browser local persistence |

## Author

**Fatima Zahrae Aamak** — Computer Science and Technology

Specialized Course Design I · Data Structures
