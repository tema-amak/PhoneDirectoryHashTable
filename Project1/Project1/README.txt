PHONE DIRECTORY HASH TABLE — SIMPLIFIED VERSION

RUN
1. Extract the ZIP into a new folder.
2. Open the top-level index.html in Chrome or Edge. No server or installation is needed.
3. If the directory is empty, click Load directory and choose res/phone_directory.txt
   (or res/phone_directory_upload.csv). Both files contain the same 30 records.
4. Use F12 > Console, then insert repeated usernames with different phone numbers.
5. If using Visual Studio, open Project1/Project1.slnx to view the source files.
   This is a JavaScript website, not a C++ executable: run index.html in a browser.

FILES
hash_table.js: record list, hash function, table construction, searching and insertion
               probing, duplicate phone checks and deletion.
storage.js: browser local storage, TXT/CSV import, CSV and report export.
script.js: UI operations, form handling, statistics, drawing and button events.
index.html: original layout, with three script references.
style.css: original design (unchanged).
res/: original sample TXT and a CSV converted from the same data.

ALGORITHM
Capacity = 67. The original hash is result = (result * 131 + characterCode) % 67.
Linear probing uses (home + step) % 67. The two indexes are rebuilt from records,
so deleting a record does not leave an invalid probe chain. Phone numbers are
unique; usernames can repeat. The collision statistic counts displaced records.
Average search length is the mean of the most recent 20 searches.

DEMO
Load the 30 records (capacity 67, load 44.8%, 12 displaced username records).
Search Ali: two matching records. Add Ali with a new phone 0551000031 and an
address; inspect the username index and F12 console. Search Ali again: three
matches. Search by the new phone. Edit or remove just that contact. Save the
directory and reload the page to verify browser storage.

VALIDATION
The original and simplified scripts were compared using a JavaScript runtime
with a simulated DOM. The 13 operation snapshots (both slot arrays, displayed
HTML, search results, console output, file exports and stored data) matched.
All scripts passed syntax checks. A live browser run was not available in the
test environment; please launch index.html locally to confirm the interface.
