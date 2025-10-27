let users = JSON.parse(localStorage.getItem("user")) || [];
let userLogin = JSON.parse(localStorage.getItem("userLogin")) || [];
let accounts = JSON.parse(localStorage.getItem("accounts")) || [];
let courseOffline = JSON.parse(localStorage.getItem("listCourseOffline")) || [];
let courseOnline = JSON.parse(localStorage.getItem("listCourseOnline")) || [];
let examCourse = JSON.parse(localStorage.getItem("exams")) || [];

let logOff = document.querySelector("#log-out");

logOff.addEventListener("click", function (e) {
  userLogin.statur = false;
  e.preventDefault();

  Swal.fire({
    title: "Bạn có chắc muốn đăng xuất?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Đăng xuất",
    cancelButtonText: "Huỷ",
    reverseButtons: true,
  }).then((result) => {
    if (result.isConfirmed) {
      // Nếu người dùng xác nhận đăng xuất
      localStorage.setItem("userLogin", JSON.stringify(userLogin));
      window.location.href = "home.html"; // Chuyển về trang đăng nhập
    }
  });
});

// Kiểm tra người dùng đang đăng nhập
let currentUser = userLogin;
if (currentUser.statur === false) {
  window.location.href = "home.html";
}

document.addEventListener("DOMContentLoaded", function () {
  // Lấy query string từ URL, ví dụ: "?account=123"
  const queryString = window.location.search;

  // Dùng URLSearchParams để phân tích query string
  const urlParams = new URLSearchParams(queryString);
  // Lấy giá trị của tham số "account" từ query string
  const accountId = urlParams.get("account");

  let homePage = document.querySelector("#icon-go-home");
  homePage.addEventListener("click", function () {
    window.location.href = "account.html";
  });

  let nameUser = document.querySelector("#name-user-login");
  let emailUser = document.querySelector("#email-user-login");
  let imgUser = document.querySelector("#img-user-login");
  let logoAccount = document.querySelector("#logo-account");
  nameUser.textContent = userLogin.fullname;
  emailUser.textContent = userLogin.email;
  imgUser.src = userLogin.imgUser || "../assets/images/avatar-login.png";

  function showDeatilAccount(indexAccount) {
    let nameAccount = document.querySelector("#name-Account");
    let accountType = document.querySelector("#role-Account");
    let accountId = document.querySelector("#accountId");
    let birthdayAccount = document.querySelector("#birthDate");
    let homeTownAccount = document.querySelector("#homeTown");
    let numberPhoneAccount = document.querySelector("#phoneNumber");
    let emailAccount = document.querySelector("#emailAccount");
    let schoolAccount = document.querySelector("#schoolAccount");
    let idStudentAccount = document.querySelector("#studentId");
    let yearStudiesAcconut = document.querySelector("#yearStudy");
    let majorAccount = document.querySelector("#major");
    let typeAccount = document.querySelector("#type-account");

    let accountFind = accounts.find((account) => account.id == indexAccount); // Tìm tài khoản trong mảng accounts dựa trên accountId
    logoAccount.src = "../assets/images/avatar-login.png";
    nameAccount.textContent = accountFind.fullname;
    accountId.textContent = accountFind.id;
    accountType.textContent = accountFind.accountTypes;
    birthdayAccount.textContent = accountFind.date;
    homeTownAccount.textContent = accountFind.contry;
    numberPhoneAccount.textContent = accountFind.numberPhone;
    emailAccount.textContent = accountFind.email;
    schoolAccount.textContent = accountFind.school;
    idStudentAccount.textContent = accountFind.studentCode;
    yearStudiesAcconut.textContent = accountFind.yearStudies;
    majorAccount.textContent = accountFind.Industry;
    typeAccount.textContent = accountFind.accountTypes;
  }
  showDeatilAccount(accountId);
  attachEditHandlers();

  let modalEdit = document.querySelector("#modal-edit-account");
  function attachEditHandlers() {
    document
      .querySelector("#btn-edit-account")
      .addEventListener("click", function () {
        openEditModal(accountId);
        modalEdit.style.display = "flex";
      });
  }

  // Mở modal và lưu index
  function openEditModal(indexAccount) {
    let accountFind = accounts.find((account) => account.id == indexAccount); // Tìm tài khoản trong mảng accounts dựa trên accountId

    let outModalEdit = document.querySelector("#out-icon-edit");
    outModalEdit.addEventListener("click", function () {
      modalEdit.style.display = "none";
    });
    let cancelBtn = document.querySelector("#btn-cancel");
    cancelBtn.addEventListener("click", function () {
      modalDelete.style.display = "none";
    });

    document.querySelector("#edit-name").value = accountFind.fullname;
    document.querySelector("#edit-date").value = accountFind.date;
    document.querySelector("#edit-email").value = accountFind.email;
    document.querySelector("#edit-contry").value = accountFind.contry;
    document.querySelector("#edit-phone").value = accountFind.numberPhone;
    document.querySelector("#edit-account-type").value =
      accountFind.accountTypes;
    document.querySelector("#edit-school").value = accountFind.school;
    document.querySelector("#edit-student-code").value =
      accountFind.studentCode;
    document.querySelector("#edit-year-studies").value =
      accountFind.yearStudies;
    document.querySelector("#edit-industry").value = accountFind.Industry;

    let btnUpdateAccount = document.querySelector("#btn-save-accounts");
    btnUpdateAccount.addEventListener("click", function (e) {
      e.preventDefault();
      // Get the updated values from the modal fields
      let updatedName = document.querySelector("#edit-name").value.trim();
      let updatedDate = document.querySelector("#edit-date").value.trim();
      let updatedEmail = document.querySelector("#edit-email").value.trim();
      let updatedContry = document.querySelector("#edit-contry").value.trim();
      let updatedPhone = document.querySelector("#edit-phone").value.trim();
      let updatedAccountType = document
        .querySelector("#edit-account-type")
        .value.trim();
      let updatedSchool = document.querySelector("#edit-school").value.trim();
      let updatedStudentCode = document
        .querySelector("#edit-student-code")
        .value.trim();
      let updatedYearStudies = document
        .querySelector("#edit-year-studies")
        .value.trim();
      let updatedIndustry = document
        .querySelector("#edit-industry")
        .value.trim();

      accountFind.fullname = updatedName;
      accountFind.date = updatedDate;
      accountFind.email = updatedEmail;
      accountFind.contry = updatedContry;
      accountFind.numberPhone = updatedPhone;
      accountFind.accountTypes = updatedAccountType;
      accountFind.school = updatedSchool;
      accountFind.studentCode = updatedStudentCode;
      accountFind.yearStudies = updatedYearStudies;
      accountFind.Industry = updatedIndustry;

      localStorage.setItem("accounts", JSON.stringify(accounts));
      location.reload();
      modalEdit.style.display = "none";
    });
  }
});

let bodyOfflineCourse = document.querySelector("#body-render-offline-course");

function renderOffitCourse() {
  bodyOfflineCourse.innerHTML = ""; // Xoá nội dung cũ (nếu có)
  const queryString = window.location.search;

  let numberOfflineCourse = document.querySelector("#number-course-offline");

  // Dùng URLSearchParams để phân tích query string
  const urlParams = new URLSearchParams(queryString);
  // Lấy giá trị của tham số "account" từ query string
  const accountId = urlParams.get("account");

  courseOffline.slice(0, 5).forEach((course) => {
    // Lọc sinh viên có trong danh sách accounts
    const matchedStudents = (course.students || []).filter(
      (student) => accountId === student.id
    );

    // Nếu khoá học không có sinh viên trùng khớp thì bỏ qua (nếu muốn)
    if (matchedStudents.length === 0) return;

    numberOfflineCourse.textContent = matchedStudents.length;

    // Tạo hàng cho mỗi khoá học
    let row = `
    <div class="card">
    <div class="box-card">
    <img class="img-proress" src="../assets/images/Avatar-1.png" alt="">
    <div>
    <div class="title">${course.name}</div>
    <div class="provider">${course.center}</div>
    </div>
    </div>
    <!-- Progress Bar -->
    <div class="block-progress-bar">
    <div class="progress-bar">
    <div class="progress-bar-fill" style="width: 70%"></div> 
    </div>
    <div class="progress-text">50/50 bài học</div> <!-- Text showing progress -->
    </div>
    <a href="course_details.html" class="btn-detail">Xem chi tiết</a>
    </div>
    `;
    bodyOfflineCourse.innerHTML += row;
  });
}

renderOffitCourse();

let bodyExamCourse = document.querySelector("#body-render-exam-course");

function renderExam() {
  bodyExamCourse.innerHTML = "";

  const queryString = window.location.search;
  // Dùng URLSearchParams để phân tích query string
  const urlParams = new URLSearchParams(queryString);
  // Lấy giá trị của tham số "account" từ query string
  const accountId = urlParams.get("account");

  let numberExamCourse = document.querySelector("#number-exam");
  
  
  examCourse.slice(0, 5).forEach((exam) => {

    const matchedStudentsExam = (exam.students || []).filter(
      (student) => accountId === student.id
    );


    // Nếu khoá học không có sinh viên trùng khớp thì bỏ qua (nếu muốn)
    if (matchedStudentsExam.length === 0) return;

     numberExamCourse.textContent = matchedStudentsExam.length;

    let card = `
     <div class="card">
              <div class="box-card">
                <img class="img-proress" src="../assets/icons/Avatar-coco.png" alt="">
                <div>
                  <div class="title">${exam.course}</div>
                  <div class="provider">${exam.partner}</div>
                </div>
              </div>
              <!-- Progress Bar -->
              <div class="block-progress-bar">
                <div class="progress-bar">
                  <div class="progress-bar-fill" style="width: 62%"></div> <!-- Adjust the width for the progress -->
                </div>
                <div class="progress-text">16/50 bài học</div> <!-- Text showing progress -->
              </div>
              <a href="#" class="btn-detail">Xem chi tiết</a>
            </div>

    `;
    bodyExamCourse.innerHTML += card;
  });
}

renderExam();

// render các khoá học onl
let allStudentsInCoursesOnline = courseOffline.flatMap(
  (course) => course.students || []
);

let bodyElearningCourse = document.querySelector(
  "#body-render-elearning-course"
);

function renderOnlineCourse() {
  bodyElearningCourse.innerHTML = ""; // Xoá nội dung cũ (nếu có)
  const queryString = window.location.search;

  // Dùng URLSearchParams để phân tích query string
  const urlParams = new URLSearchParams(queryString);
  // Lấy giá trị của tham số "account" từ query string
  const accountId = urlParams.get("account");

  let numberOnlineCourse = document.querySelector("#number-course-online");

  courseOnline.slice(0, 5).forEach((course) => {

    const matchedStudentsOnline = (course.learner || []).filter(
      (student) => accountId === student.id
    );

    // Nếu khoá học không có sinh viên trùng khớp thì bỏ qua (nếu muốn)
    if (matchedStudentsOnline.length === 0) return;

    numberOnlineCourse.textContent = matchedStudentsOnline.length;

    // Tạo hàng cho mỗi khoá học
    let row = `
               <div class="card">
                          <div class="box-card">
                            <img class="img-proress" src="../assets/images/Avatar-1.png" alt="">
                            <div>
                              <div class="title">${course.courseName}</div>
                              <div class="provider">${course.organization}</div>
                            </div>
                          </div>
                          <!-- Progress Bar -->
                          <div class="block-progress-bar">
                            <div class="progress-bar">
                              <div class="progress-bar-fill" style="width: 50%"></div> 
                            </div>
                            <div class="progress-text">25/50 bài học</div> <!-- Text showing progress -->
                          </div>
                          <a href="#" class="btn-detail">Xem chi tiết</a>
                        </div>
    `;
    bodyElearningCourse.innerHTML += row;
  });
}

renderOnlineCourse();
