
class Student {
  #grades;
  #attendance;

  constructor(id, name, grades, attendance) {
    if (typeof name !== "string" || name.trim() === "") {
      throw new Error("برجاء إدخال اسم الطالب قبل الإضافة.");
    }

    this.id = id;
    this.name = name.trim();
    this.grades = grades;         // يستدعي set grades
    this.attendance = attendance; // يستدعي set attendance
  }

  set grades(arr) {
    if (!Array.isArray(arr) || arr.length !== 3) {
      throw new Error("يجب إدخال درجات ثلاث مواد بشكل صحيح.");
    }

    const checked = [];
    for (let i = 0; i < arr.length; i++) {
      const raw = arr[i];
      if (raw === "" || raw === null || raw === undefined || Number.isNaN(Number(raw))) {
        throw new Error(`درجة المادة رقم ${i + 1} فارغة أو غير صالحة.`);
      }
      const score = Number(raw);
      if (score < 0 || score > 100) {
        throw new Error(`درجة المادة رقم ${i + 1} يجب أن تكون بين 0 و 100.`);
      }
      checked.push(score);
    }

    this.#grades = checked;
  }

  get grades() {
    return this.#grades;
  }

  set attendance(val) {
    if (val === "" || val === null || val === undefined || Number.isNaN(Number(val))) {
      throw new Error("نسبة الحضور لا يمكن أن تترك فارغة.");
    }
    const rate = Number(val);
    if (rate < 0 || rate > 100) {
      throw new Error("نسبة الحضور يجب أن تقع بين 0 و 100.");
    }
    this.#attendance = rate;
  }

  get attendance() {
    return this.#attendance;
  }

  calculateAverage() {
    const sum = this.#grades.reduce((acc, grade) => acc + grade, 0);
    return sum / this.#grades.length;
  }

  calculateGrade(avg) {
    if (avg >= 90) return "A";
    if (avg >= 80) return "B";
    if (avg >= 70) return "C";
    if (avg >= 60) return "D";
    if (avg >= 50) return "E";
    return "F";
  }

  calculateStatus(avg) {
    if (avg >= 50 && this.#attendance >= 75) {
      return "ناجح";
    }
    return "يحتاج مراجعة";
  }
}

// الخطوة 3: عناصر DOM والمصفوفة والتقاط الأخطاء
const studentsList = [];
let studentSerial = 101;

const nameField = document.getElementById("nameField");
const m1Field = document.getElementById("m1Field");
const m2Field = document.getElementById("m2Field");
const m3Field = document.getElementById("m3Field");
const attendanceField = document.getElementById("attendanceField");

const addStudentBtn = document.getElementById("addStudentBtn");
const activateMercyBtn = document.getElementById("activateMercyBtn");

const errorAlert = document.getElementById("errorAlert");
const addedStudentsBox = document.getElementById("addedStudentsBox");
const mercyReportBox = document.getElementById("mercyReportBox");

function showErrorMessage(msg) {
  errorAlert.textContent = msg;
  errorAlert.classList.remove("d-none");
}

function hideErrorMessage() {
  errorAlert.textContent = "";
  errorAlert.classList.add("d-none");
}

function resetInputs() {
  nameField.value = "";
  m1Field.value = "";
  m2Field.value = "";
  m3Field.value = "";
  attendanceField.value = "";
}

function appendStudentCard(student) {
  const avg = student.calculateAverage();
  const grade = student.calculateGrade(avg);
  const status = student.calculateStatus(avg);

  addedStudentsBox.innerHTML += `
    <div class="d-flex justify-content-between align-items-center border-bottom py-2">
      <div>
        <span class="fw-bold">${student.name}</span>
        <small class="text-muted d-block">الدرجات: [${student.grades.join(", ")}] | الحضور: ${student.attendance}%</small>
      </div>
      <div class="text-start">
        <span class="badge bg-secondary">المتوسط: ${avg.toFixed(2)}</span>
        <span class="badge bg-info text-dark">تقدير: ${grade}</span>
        <span class="badge bg-light text-dark border">${status}</span>
      </div>
    </div>
  `;
}

addStudentBtn.onclick = function () {
  hideErrorMessage();

  try {
    const newStudent = new Student(
      studentSerial++,
      nameField.value,
      [m1Field.value, m2Field.value, m3Field.value],
      attendanceField.value
    );

    studentsList.push(newStudent);
    appendStudentCard(newStudent);
    resetInputs();
  } catch (err) {
    showErrorMessage(err.message);
  }
};

// الخطوة 4: لجنة الرأفة (filter, map, reduce)
activateMercyBtn.onclick = function () {
  const strugglingStudents = studentsList.filter((student) => {
    const avg = student.calculateAverage();
    return avg >= 40 && avg <= 49;
  });

  if (strugglingStudents.length === 0) {
    mercyReportBox.innerHTML = `<p class="text-muted mb-0">لا يوجد طلاب متعثرون (متوسطهم بين 40 و 49) ضمن القائمة الحالية.</p>`;
    return;
  }

  const boostedList = strugglingStudents.map((student) => {
    const avgBefore = student.calculateAverage();
    return {
      name: student.name,
      avgBefore,
      avgAfter: avgBefore + 5
    };
  });

  const sumAfter = boostedList.reduce((acc, item) => acc + item.avgAfter, 0);
  const mercyAvg = sumAfter / boostedList.length;

  const studentItemsHtml = boostedList
    .map((item) => `<li><strong>${item.name}</strong>: من ${item.avgBefore.toFixed(2)} إلى ${item.avgAfter.toFixed(2)}</li>`)
    .join("");

  mercyReportBox.innerHTML = `
    <p class="mb-2"><strong>عدد الطلاب المتعثرين:</strong> ${boostedList.length}</p>
    <p class="mb-1"><strong>أسماء الطلاب بعد إضافة 5 درجات للمتوسط:</strong></p>
    <ul class="mb-3">${studentItemsHtml}</ul>
    <p class="mb-0"><strong>المتوسط العام لدرجاتهم بعد التعديل:</strong> ${mercyAvg.toFixed(2)}</p>
  `;
};
