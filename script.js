// ======= CONFIG =======
const PASSWORD = "1234"; // Admin password

// ===== SHIFT STARTS PER DEPARTMENT/POSITION =======
function getShiftTime(department, position){
  if(department === "Housekeeping" && position === "Apartment"){
    return "08:00:00";
  } else if(department === "Front Desk"){
    return "08:00:00";
  } else if(department === "Lounge"){
    return "14:00:00";
  } else {
    return "08:00:00"; // default for all others
  }
}

// ===== DEPARTMENT → POSITION =======
const deptPositions = {
  "Front Desk": ["Porter", "Receptionist", "Supervisor"],
  "Housekeeping": ["Lounge", "Apartment"],
  "Kitchen": ["Head Chef", "Kitchen Assistant", "Cook"],
  "Lounge": ["Waitress", "Bar Tender"],
  "Others": ["Storekeeper", "Accountant"]
};

// ===== ADMIN LOGIN =======
function login() {
  const pass = document.getElementById("password").value;
  if(pass === PASSWORD){
    document.getElementById("loginSection").style.display = "none";
    document.getElementById("clockSection").style.display = "block";
    document.getElementById("attendanceSection").style.display = "block";
    document.getElementById("exportSection").style.display = "block";
    initFilters();
  } else {
    document.getElementById("loginError").innerText = "Incorrect Password";
  }
}

// ===== DYNAMIC POSITION DROPDOWN =======
function updatePositions() {
  const dept = document.getElementById("department").value;
  const posSelect = document.getElementById("position");
  posSelect.innerHTML = '<option value="">Select Position</option>';
  if(deptPositions[dept]){
    deptPositions[dept].forEach(pos => {
      const option = document.createElement("option");
      option.value = pos;
      option.textContent = pos;
      posSelect.appendChild(option);
    });
  }
}

// ===== LOCAL STORAGE & DAILY RESET =======
let records = JSON.parse(localStorage.getItem("records")) || [];
const todayDate = new Date().toLocaleDateString();
records = records.filter(r => r.date === todayDate);

// ===== SAVE & RENDER =======
function saveAndRender() {
  localStorage.setItem("records", JSON.stringify(records));
  render();
}

// ===== RENDER ATTENDANCE TABLE =======
function render() {
  const tbody = document.getElementById("records");
  tbody.innerHTML = "";

  const filterDept = document.getElementById("filterDept").value;
  const filterPos = document.getElementById("filterPos").value;

  records.forEach(r => {
    if((filterDept && r.department !== filterDept) ||
       (filterPos && r.position !== filterPos)) return;

    // CHECK LATE / EARLY
    let rowClass = "";
    if(r.in !== "-"){
      const clockInTime = new Date(`1970-01-01T${r.in}`);
      const shiftTime = new Date(`1970-01-01T${getShiftTime(r.department, r.position)}`);
      rowClass = clockInTime > shiftTime ? "late" : "early";
    }

    tbody.innerHTML += `
      <tr class="${rowClass}">
        <td>${r.name}</td>
        <td>${r.department}</td>
        <td>${r.position}</td>
        <td>${r.in}</td>
        <td>${r.out}</td>
      </tr>
    `;
  });

  // AUTO-DISABLE CLOCK BUTTONS
  const last = records[records.length -1];
  if(last && last.out === "-"){
    document.getElementById("clockInBtn").disabled = true;
    document.getElementById("clockOutBtn").disabled = false;
  } else {
    document.getElementById("clockInBtn").disabled = false;
    document.getElementById("clockOutBtn").disabled = true;
  }
}

// ===== CLOCK IN =====
function clockIn() {
  const name = document.getElementById("employeeName").value.trim();
  const dept = document.getElementById("department").value;
  const pos = document.getElementById("position").value;
  if(!name || !dept || !pos) return alert("Enter name, department, and position");

  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-GB');

  records.push({
    name: name,
    department: dept,
    position: pos,
    date: todayDate,
    in: timeStr,
    out: "-"
  });
  saveAndRender();
}

// ===== CLOCK OUT =====
function clockOut() {
  const now = new Date().toLocaleTimeString('en-GB');
  const last = records[records.length -1];
  if(!last || last.out !== "-") return alert("Clock in first");

  last.out = now;
  saveAndRender();
}

// ===== EXPORT CSV =====
function exportCSV() {
  let csv = "Name,Department,Position,Clock In,Clock Out\n";
  records.forEach(r => {
    csv += `${r.name},${r.department},${r.position},${r.in},${r.out}\n`;
  });
  const blob = new Blob([csv], {type: 'text/csv'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "attendance.csv";
  a.click();
}

// ===== INIT FILTER POSITION DROPDOWN =====
function initFilters() {
  const filterPos = document.getElementById("filterPos");
  filterPos.innerHTML = '<option value="">All Positions</option>';
  Object.values(deptPositions).flat().forEach(pos => {
    const option = document.createElement("option");
    option.value = pos;
    option.textContent = pos;
    filterPos.appendChild(option);
  });
}

// INITIAL RENDER
saveAndRender();
