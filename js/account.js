let users = JSON.parse(localStorage.getItem("user")) || [];
let userLogin = JSON.parse(localStorage.getItem("userLogin")) || [];
let accounts = JSON.parse(localStorage.getItem("accounts")) || [];


let btnAddAccount = document.querySelector("#btn-add-account");
let modalAdd = document.querySelector("#modal-add-account");
btnAddAccount.addEventListener("click", function () {
  modalAdd.style.display = "flex";
});

document.addEventListener("DOMContentLoaded", function () {
  numberAccounts();
  attachDeleteHandlers();
  attachEditHandlers();
  renderAccounts(getFilteredAccounts());
});


let nameUser = document.querySelector("#name-user-login");
let emailUser = document.querySelector("#email-user-login");
let imgUser = document.querySelector("#img-user-login");
nameUser.textContent = userLogin.fullname;
emailUser.textContent = userLogin.email;
imgUser.src = userLogin.imgUser || "../assets/images/avatar-login.png";


let logOff = document.querySelector("#log-out");

logOff.addEventListener("click", function (e) {
  userLogin.statur = false;
  e.preventDefault();

  Swal.fire({
    title: 'Bạn có chắc muốn đăng xuất?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Đăng xuất',
    cancelButtonText: 'Huỷ',
    reverseButtons: true
  }).then((result) => {
    if (result.isConfirmed) {
      // Nếu người dùng xác nhận đăng xuất
      localStorage.setItem("userLogin", JSON.stringify(userLogin));
      window.location.href = "home.html";   // Chuyển về trang đăng nhập
    }
  });
});


  // Kiểm tra người dùng đang đăng nhập
let currentUser = userLogin;
if (currentUser.statur === false) {
  window.location.href = "home.html";
}


let currentPage = 1;
let recordsPerPage = 5;

function renderPagination(accountList = accounts) {
  let totalPage = Math.ceil(accountList.length / recordsPerPage); // Calculate total pages dynamically
  document.querySelector("#total-page").textContent = totalPage;
  document.querySelector("#number-page").textContent = currentPage;

  // Disable buttons based on current page
  document.querySelector("#btnPrev").disabled = currentPage === 1;
  document.querySelector("#btnNext").disabled = currentPage >= totalPage;
}

document.querySelector("#btnPrev").addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    renderAccounts(getFilteredAccounts());
  }
});

document.querySelector("#btnNext").addEventListener("click", () => {
  const totalPage = Math.ceil(getFilteredAccounts().length / recordsPerPage);
  if (currentPage < totalPage) {
    currentPage++;
    renderAccounts(getFilteredAccounts());
  }
});

// Update renderAccounts to ensure pagination consistency
function renderAccounts(accountList = accounts) {
  let tbody = document.getElementById("table-body");
  tbody.innerHTML = "";

  // Reset currentPage if it exceeds the total pages for the current account list
  let totalPage = Math.ceil(accountList.length / recordsPerPage);
  if (currentPage > totalPage) {
    currentPage = totalPage || 1; // Set to last page or 1 if no accounts
  }

  let start = (currentPage - 1) * recordsPerPage;
  let end = start + recordsPerPage;
  let paginatedAccounts = accountList.slice(start, end);

  paginatedAccounts.forEach((acc, index) => {
    let accountId = (currentPage - 1) * recordsPerPage + index + 1;
    const row = `
      <tr>
        <td><input type="checkbox" /></td>
        <td class="link-detail-account">${acc.id}</td>
        <td data-id="${accountId}"><a class="link-detail-account" href="./detailtsAccount.html?account=${acc.id}">${acc.fullname}</a></td>
        <td>${acc.email}</td>
        <td>${acc.date}</td>
        <td>${acc.numberPhone}</td>
        <td>${acc.contry}</td>
        <td><p class="account-type ${getAccountTypeClass(acc.accountTypes)}">${acc.accountTypes}</p></td>
        <td class="actions">
          <img class="trashIcon" src="../assets/icons/trash-icon.png" alt="Xoá" title="Xoá">
          <img class="btnEdit" data-id="${acc.id}" src="../assets/icons/edit-icon.png" alt="Sửa" title="Sửa">
        </td>
      </tr>
    `;
    tbody.innerHTML += row;
  });

  renderPagination(accountList); // Update pagination controls
  attachDeleteHandlers();
  attachEditHandlers();
}

// Update search and filter to reset pagination
document.querySelector("#input-search-account").addEventListener("input", function () {
  currentPage = 1; // Reset to first page on search
  searchAccount(this.value);
});


// lọc các tài khoản có type  giống nhau
let listItems = document.querySelectorAll(".box-list");
listItems.forEach(item => {
  item.addEventListener("click", () => {
    currentPage = 1; // Reset to first page on filter
    let type = item.getAttribute("data-type");
    if (type === "Tất cả") {
      renderAccounts(accounts);
    } else {
      let filteredAccount = accounts.filter(acc => acc.accountTypes === type);
      renderAccounts(filteredAccount);
    }
  });
});

document.querySelector("#btnPrev").addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    renderAccounts(getFilteredAccounts());
  }
});

document.querySelector("#btnNext").addEventListener("click", () => {
  const totalPage = Math.ceil(getFilteredAccounts().length / recordsPerPage);
  if (currentPage < totalPage) {
    currentPage++;
    renderAccounts(getFilteredAccounts());
  }
});


function getFilteredAccounts() {
  let searchText = document.querySelector("#input-search-account").value.toLowerCase();

  return accounts.filter(acc => {
    const matchSearch =
                        acc.fullname.toLowerCase().includes(searchText) ||
                        acc.email.toLowerCase().includes(searchText) ||
                        acc.studentCode.toLowerCase().includes(searchText) ||
                        acc.contry.toLowerCase().includes(searchText) ||
                        acc.numberPhone.toLowerCase().includes(searchText) ||
                        acc.accountTypes.toLowerCase().includes(searchText);              
    return matchSearch;
  });
}

function getAccountTypeClass(type) {
  switch (type) {
    case "Sinh viên":
      return "student";
    case "Nhà trường":
      return "school";
    case "Giảng viên":
      return "teacher";
    case "Trợ giảng":
      return "assistant";
    case "Nhân viên dịnh vụ":
      return "staff";
    default:
      return "default-type";
  }
}


let btnAddAccounts = document.querySelector("#btn-add-accounts");
btnAddAccounts.addEventListener("click", function (event) {
  event.preventDefault();
  resetError();
  let name = document.querySelector("#input-name").value.trim();
  let date = document.querySelector("#input-date").value.trim();
  let email = document.querySelector("#input-email").value.trim();
  let contry = document.querySelector("#input-contry").value.trim();
  let numberPhone = document.querySelector("#input-phone").value.trim();
  let accountTypes = document.querySelector("#account-type").value.trim();
  let school = document.querySelector("#input-school").value.trim();
  let studentCode = document.querySelector("#input-student-code").value.trim();
  let yearStudies = document.querySelector("#yearStudiesInput").value.trim();
  let Industry = document.querySelector("#Industry").value.trim();
  let imgUser = document.querySelector("#up-loand-file").value.trim();

  

  let errorName = document.querySelector("#error-name");
  let errorDate = document.querySelector("#error-date");
  let errorEmail = document.querySelector("#error-email");
  let errorContry = document.querySelector("#error-contry");
  let errorNumberPhone = document.querySelector("#error-phone");
  let errorAccountTypes = document.querySelector("#error-account-type");
  let errorStudentCode = document.querySelector("#error-student-code");
  let errorYearStudies = document.querySelector("#error-year-studies");

  let isValid = true;
  errorName.textContent = "";
  errorDate.textContent = "";
  errorEmail.textContent = "";
  errorContry.textContent = "";
  errorNumberPhone.textContent = "";
  errorAccountTypes.textContent = "";
  errorStudentCode.textContent = "";
  errorYearStudies.textContent = "";
  let foundUser = users.find(user => user.email === email);
  if (!foundUser) {errorEmail.textContent = "Email không tồn tại !"; errorEmail.style.color = "red"; isValid = false; }
  if (!name) { errorName.textContent = "Tên không được để trống !"; errorName.style.color = "red"; isValid = false; }
  if (!date) { errorDate.textContent = "Ngày sinh không được để trống !"; errorDate.style.color = "red"; isValid = false; }
  if (!email) { errorEmail.textContent = "Email không được để trống !"; errorEmail.style.color = "red"; isValid = false; }
  else if (!isValidEmail(email)) { errorEmail.textContent = "Email không đúng định dạng"; errorEmail.style.color = "red"; isValid = false; }
  if (!contry) { errorContry.textContent = "Quê quán không được để trống !"; errorContry.style.color = "red"; isValid = false; }
  if (!numberPhone) { errorNumberPhone.textContent = "Số điện thoại không được để trống !"; errorNumberPhone.style.color = "red"; isValid = false; }
  if (!accountTypes) { errorAccountTypes.textContent = "Loại tài khoản không được để trống !"; errorAccountTypes.style.color = "red"; isValid = false; }
  if (!studentCode) { errorStudentCode.textContent = "Mã sinh viên không được để trống !"; errorStudentCode.style.color = "red"; isValid = false; }
  if (!yearStudies) { errorYearStudies.textContent = "Năm học không đuợc để trống !"; errorYearStudies.style.color = "red"; isValid = false; }
  let isEmailExists = accounts.find(account => account.email === email);
  if (isEmailExists) {
    errorEmail.textContent = "Email đã được sử dụng !"; errorEmail.style.color = "red"; isValid = false;
  }
  let isStudentCodeExists = accounts.find(account => account.studentCode === studentCode);
if (isStudentCodeExists) {
  errorStudentCode.textContent = "Mã tài khoản đã được sử dụng!";
  errorStudentCode.style.color = "red";
  isValid = false;
}

  if (!isValid) return;

  

  let account = {
    id: Math.ceil(Math.random() * 10000),
    fullname: name,
    date,
    email,
    contry,
    numberPhone,
    accountTypes,
    school,
    studentCode,
    yearStudies,
    Industry,
    imgUser
  };

  accounts.unshift(account);
  localStorage.setItem("accounts", JSON.stringify(accounts));
  resetform();
  modalAdd.style.display = "none";
  showAddSuccessToast();
  numberAccounts();
  renderAccounts(getFilteredAccounts());
});

function isValidEmail(email) {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(com|vn)$/;
  return emailRegex.test(email);
}

let modalDelete = document.querySelector("#modal-delete");
let cancelBtn = document.querySelector("#btn-cancel-add");
let deleteBtn = document.querySelector(".btn-delete");
let deleteIndex = null;//biến lưu địa chỉ tài khoản cần xóa

// lấy địa chỉ phần tử cần xoá
function attachDeleteHandlers() {
  document.querySelectorAll(".trashIcon").forEach((btn) => {
    btn.addEventListener("click", function () {
      modalDelete.style.display = "flex";
      // Lấy ID tài khoản từ dòng chứa nút xoá
      let accountId = this.closest("tr").querySelector("td:nth-child(2)").textContent;
      deleteIndex = accounts.findIndex(acc => acc.id == accountId);
    });
  });
}

//Xoá tài khoản với hàm splice(vị trí , số lượng phần tử xoá)
deleteBtn.addEventListener("click", function () {
  if (deleteIndex !== null) {
    accounts.splice(deleteIndex, 1);
    localStorage.setItem("accounts", JSON.stringify(accounts));
    renderAccounts(getFilteredAccounts());
    numberAccounts();
    modalDelete.style.display = "none";
    showDeleteSuccessToast();
  }
});


cancelBtn.addEventListener("click", function () {
  modalDelete.style.display = "none";
});

window.addEventListener("click", function (e) {
  if (e.target === modalDelete) {
    modalDelete.style.display = "none";
  }
});


let outModalEdit = document.querySelector("#out-icon-edit");
outModalEdit.addEventListener("click", function () {
  modalEdit.style.display = "none";
});

let outModalAdd = document.querySelector("#out-icon");
outModalAdd.addEventListener("click", function () {
  resetError();
  modalAdd.style.display = "none";
});

/**
 * hàm thông báo xoá tài khoản thành công
 */
function showDeleteSuccessToast() {
  let toast = document.querySelector("#toast");
  toast.style.display = "flex";
  toast.style.opacity = 1;
  setTimeout(() => {
    toast.style.opacity = 0;
    setTimeout(() => (toast.style.display = "none"), 300);
  }, 2000);
}

/**
 * hàm thông báo cập nhật tài khoản thành công
 */
function showEditSuccessToast() {
  let edit = document.querySelector("#edit-done");
  edit.style.display = "flex";
  edit.style.opacity = 1;
  setTimeout(() => {
    edit.style.opacity = 0;
    setTimeout(() => (edit.style.display = "none"), 300);
  }, 2000);
}

/**
 * hàm thông báo thêm thành công tài khoản
 */
function showAddSuccessToast() {
  let toast = document.querySelector("#done");
  toast.style.display = "flex";
  toast.style.opacity = 1;
  setTimeout(() => {
    toast.style.opacity = 0;
    setTimeout(() => (toast.style.display = "none"), 300);
  }, 2000);
}
// số lượng các loại tài khoản
function numberAccounts() {
  let numberAccount = document.querySelector("#number-account-all");
let numberStudentaccount = document.querySelector("#number-student-account");
let numberSchool = document.querySelector("#number-school-account");
let numberTeacherAccount = document.querySelector("#number-teacher-account");
let numberTeachingAssistant = document.querySelector("#number-teaching-assistant");
let numberServiceStaff = document.querySelector("#number-service-staff");


numberAccount.textContent = accounts.length;
numberStudentaccount.textContent = accounts.filter(account => account.accountTypes === "Sinh viên").length;
numberSchool.textContent = accounts.filter(account => account.accountTypes === "Nhà trường").length;
numberTeacherAccount.textContent = accounts.filter(account => account.accountTypes === "Giảng viên").length;
numberTeachingAssistant.textContent = accounts.filter(account => account.accountTypes === "Trợ giảng").length;
numberServiceStaff.textContent = accounts.filter(account => account.accountTypes === "Nhân viên dịch vụ").length;
}
numberAccounts();

// hàm tìm kiếm bằng tên , mã sinh viên và email
function searchAccount(keyword) {
  keyword = keyword.trim().toLowerCase();
  let tbody = document.querySelector("#table-body");

  if (!keyword) {
    renderAccounts();
    return;
  }
  const filteredAccount = accounts.filter(account =>
    (account.fullname && account.fullname.toLowerCase().includes(keyword)) ||
    (account.studentCode && account.studentCode.toLowerCase().includes(keyword)) ||
    (account.email && account.email.toLowerCase().includes(keyword))
  );
  if (filteredAccount.length === 0) {
    tbody.innerHTML = `<tr><td id="red" class="noProject" colspan="7">Không tìm thấy tài khoản phù hợp</td></tr>`;
    tbody.classList = "red";
    return;
  }
  tbody.innerHTML = "";
  renderAccounts(filteredAccount);
}
// load lại các ô giá trị của modal thêm
function resetform() {
  document.querySelector("#input-name").value = "";
  document.querySelector("#input-date").value = "";
  document.querySelector("#input-email").value = "";
  document.querySelector("#input-contry").value = "";
  document.querySelector("#input-phone").value = "";
  document.querySelector("#account-type").value = "";
  document.querySelector("#input-school").value = "";
  document.querySelector("#input-student-code").value = "";
  document.querySelector("#yearStudiesInput").value = "";
  document.querySelector("#Industry").value = "";
}
// load lại các thông báo lỗi
function resetError() {
  document.querySelector("#error-name").textContent = "";
  document.querySelector("#error-date").textContent = "";
  document.querySelector("#error-email").textContent = "";
  document.querySelector("#error-contry").textContent = "";
  document.querySelector("#error-phone").textContent = "";
  document.querySelector("#error-account-type").textContent = "";
  document.querySelector("#error-student-code").textContent = "";
  document.querySelector("#error-year-studies").textContent = "";
}
document.querySelector("#input-search-account").addEventListener("input", function () {
  searchAccount(this.value);
});
// Lưu index của tài khoản đang chỉnh sửa
let currentEditIndex = null;


let modalEdit = document.querySelector("#modal-edit-account");
function attachEditHandlers() {
  document.querySelectorAll(".btnEdit").forEach((btn, index) => {
    
    btn.addEventListener("click", function () {
      let accountId = this.getAttribute("data-id"); // Lấy id từ thuộc tính data-id
      let account = accounts.find(acc => acc.id == accountId);
      if (!account) return;
      let indexs = account.id;
      openEditModal(indexs);
      modalEdit.style.display = "flex";
    });
  });
}

// Mở modal và lưu index
function openEditModal(index) {

  const account = accounts.find(user => user.id === index)
// gán địa chỉ các giá trị thông tin tài khoản lên modal cập nhật
  document.querySelector("#edit-name").value = account.fullname;
  document.querySelector("#edit-date").value = account.date;
  document.querySelector("#edit-email").value = account.email;
  document.querySelector("#edit-contry").value = account.contry;
  document.querySelector("#edit-phone").value = account.numberPhone;
  document.querySelector("#edit-account-type").value = account.accountTypes;
  document.querySelector("#edit-school").value = account.school;
  document.querySelector("#edit-student-code").value = account.studentCode;
  document.querySelector("#edit-year-studies").value = account.yearStudies;
  document.querySelector("#edit-industry").value = account.Industry;
  

  let btnUpdateAccount = document.querySelector("#btn-save-accounts");
  btnUpdateAccount.addEventListener("click", function () {
  // Get the updated values from the modal fields
  let updatedName = document.querySelector("#edit-name").value.trim();
  let updatedDate = document.querySelector("#edit-date").value.trim();
  let updatedEmail = document.querySelector("#edit-email").value.trim();
  let updatedContry = document.querySelector("#edit-contry").value.trim();
  let updatedPhone = document.querySelector("#edit-phone").value.trim();
  let updatedAccountType = document.querySelector("#edit-account-type").value.trim();
  let updatedSchool = document.querySelector("#edit-school").value.trim();
  let updatedStudentCode = document.querySelector("#edit-student-code").value.trim();
  let updatedYearStudies = document.querySelector("#edit-year-studies").value.trim();
  let updatedIndustry = document.querySelector("#edit-industry").value.trim();

  account.fullname = updatedName;
  account.date = updatedDate;
  account.email = updatedEmail;
  account.contry = updatedContry;
  account.numberPhone = updatedPhone;
  account.accountTypes = updatedAccountType;
  account.school = updatedSchool;
  account.studentCode = updatedStudentCode;
  account.yearStudies = updatedYearStudies;
  account.Industry = updatedIndustry;
  localStorage.setItem("accounts", JSON.stringify(accounts));
  showEditSuccessToast();
  modalEdit.style.display = "none";
  renderAccounts(getFilteredAccounts());
  numberAccounts();
});
}


function exportToExcel() {
  const worksheet = XLSX.utils.json_to_sheet(accounts);

  // Thiết lập chiều rộng cột
  worksheet['!cols'] = [
    { wch: 5 }, 
    { wch: 20 }, 
    { wch: 10 }, 
    { wch: 20 }, 
    { wch: 25 },
    { wch: 25 },
    { wch: 25 },
    { wch: 15 }, 
    { wch: 25 },
    { wch: 25 },
    { wch: 15 }, 
    // bạn thêm tùy theo số lượng cột
  ];

  // Thiết lập chiều cao hàng (nếu muốn)
  worksheet['!rows'] = [
    { hpt: 24 }, // hàng đầu tiên (tiêu đề)
    // Các hàng khác nếu cần
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Danh sách");

  XLSX.writeFile(workbook, "danh_sach_doi_tac.xlsx");
}

document.querySelector(".excel").addEventListener("click", function (e) {
  e.preventDefault();
  exportToExcel();
});

