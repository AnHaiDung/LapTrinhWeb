let partnerList = JSON.parse(localStorage.getItem("partnerList")) || [];
let userLogin = JSON.parse(localStorage.getItem("userLogin")) || [];


let nameUser = document.querySelector("#name-user-login");
let emailUser = document.querySelector("#email-user-login");
let imgUser = document.querySelector("#img-user-login");
nameUser.textContent = userLogin.fullname;
emailUser.textContent = userLogin.email;
imgUser.src = userLogin.imgUser || "../assets/images/avatar-login.png";




  // Kiểm tra người dùng đang đăng nhập
let currentUser = userLogin;
if (currentUser.statur === false) {
  window.location.href = "home.html";
}




let logOff = document.querySelector("#log-out");


logOff.addEventListener("click", function (e) {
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
      localStorage.removeItem("userLogin"); // Xoá thông tin đăng nhập nếu có
      window.location.href = "home.html";   // Chuyển về trang đăng nhập
    }
  });
});


let currentPage = 1;
let recordsPerPage = 5;


let modalAdd = document.querySelector("#modal-add-partner");
let btnAdd = document.querySelector("#btn-add-partner");
let btnClose = document.querySelector("#modal-close");
let cancelBtn = document.querySelector("#btn-cancel-add");
btnAdd.addEventListener("click", function () {
  modalAdd.style.display = "block";
});
btnClose.addEventListener("click", function () {
  modalAdd.style.display = "none";
});
cancelBtn.addEventListener("click", function () {
  modalAdd.style.display = "none";
});


// Thêm đối tác
document.querySelector("#btn-submit-add").addEventListener("click", function (e) {
  e.preventDefault(); // Ngăn form reload trang


  let namePartner = document.querySelector("#partner-name").value.trim();
  let address = document.querySelector("#Address").value.trim();
  let website = document.querySelector("#website").value.trim();
  let hotline = document.querySelector("#hotline").value.trim();
  let emailPartner = document.querySelector("#emailPartner").value.trim();
  let imgPartner = document.querySelector("#imgPartner").value.trim();
  let specialized = Array.from(document.querySelector("#specialized").selectedOptions).map(opt => opt.value);


  let isValid = true;


  // Xóa lỗi cũ
  document.querySelector(".error-name").textContent = "";
  document.querySelector(".error-address").textContent = "";
  document.querySelector(".error-url").textContent = "";
  document.querySelector(".error-hotline").textContent = "";
  document.querySelector(".error-email").textContent = "";


  // Validate từng trường
  if (namePartner === "") {
    document.querySelector(".error-name").textContent = "Tên đối tác không được để trống.";
    isValid = false;
  }


  if (address === "") {
    document.querySelector(".error-address").textContent = "Địa chỉ không được để trống.";
    isValid = false;
  }


  if (website === "" || !/^https?:\/\/[\w\-]+(\.[\w\-]+)+[/#?]?.*$/.test(website)) {
    document.querySelector(".error-url").textContent = "Website không hợp lệ. Phải bắt đầu bằng http:// hoặc https://";
    isValid = false;
  }


  if (hotline === "" || !/^\d{8,11}$/.test(hotline)) {
    document.querySelector(".error-hotline").textContent = "Hotline phải là số có 8–11 chữ số.";
    isValid = false;
  }


  if (emailPartner === "" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailPartner)) {
    document.querySelector(".error-email").textContent = "Email không hợp lệ.";
    isValid = false;
  }

  // Kiểm tra email đã tồn tại chưa
const isEmailExists = partnerList.some(partner => 
  partner.emailPartner.trim().toLowerCase() === emailPartner.trim().toLowerCase()
);

if (isEmailExists) {
    document.querySelector(".error-email").textContent = "Email đối tác đã tồn tại.";
    isValid = false;
}



  if (isValid) {
    const newPartner = {
      id: Math.ceil(Math.random() * 10000),
      namePartner,
      address,
      website,
      hotline,
      emailPartner,
      specialized,
      imgPartner,
    };
    renderPartner(getFilteredAccounts());
    let partnerList = JSON.parse(localStorage.getItem("partnerList")) || [];
    partnerList.unshift(newPartner);
    localStorage.setItem("partnerList", JSON.stringify(partnerList));
    Swal.fire({
      title: "Xác nhận",
      text: "Thêm đối tác thành công",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Lưu",
      cancelButtonText: "Huỷ"
    })
    resetAddPartnerForm();
    modalAdd.style.display = "none";
  }
});


// Tìm kiếm
document.querySelector("#search-input-partner").addEventListener("input", () => {
  currentPage = 1;
  renderPartner(getFilteredAccounts());
});


// Lọc theo tên/email
function getFilteredAccounts() {
  let searchText = document.querySelector("#search-input-partner").value.toLowerCase();
  return partnerList.filter(acc =>
    acc.namePartner.toLowerCase().includes(searchText) ||
    acc.emailPartner.toLowerCase().includes(searchText)
  );
}


// Render đối tác
function renderPartner(list = partnerList) {
  let tbody = document.getElementById("tbody-render-partner");
  tbody.innerHTML = "";
  let start = (currentPage - 1) * recordsPerPage;
  let end = start + recordsPerPage;
  let paginatedList = list.slice(start, end);


  paginatedList.forEach((acc, index) => {
    let accountId = (currentPage - 1) * recordsPerPage + index + 1;
    const row = `
      <tr>
        <td><input type="checkbox" /></td>
        <td class="link-detail-account">${acc.id}</td>
        <td data-id="${accountId}">
          <a href="../pages/detail_account.html?partner=${acc.id}">${acc.namePartner}</a>
        </td>
        <td>
          ${Array.isArray(acc.specialized)
        ? acc.specialized.map(sp => `<span class="badge badge-${sp.toLowerCase()}">${sp}</span>`).join(" ")
        : `<span class="badge badge-${acc.specialized.toLowerCase()}">${acc.specialized}</span>`
      }
        </td>
        <td>${acc.website}</td>
        <td>${acc.hotline}</td>
        <td>${acc.address}</td>
        <td class="actions">
          <img class="trashIcon" data-id="${acc.id}" src="../assets/icons/trash-icon.png" alt="Xoá" title="Xoá">
          <img class="btnEdit" data-id="${acc.id}" src="../assets/icons/edit-icon.png" alt="Sửa" title="Sửa">
        </td>
      </tr>
    `;
    tbody.innerHTML += row;
   
  });

// Gán sự kiện xóa cho mỗi biểu tượng thùng rác
document.querySelectorAll(".trashIcon").forEach(icon => {
  icon.addEventListener("click", function () {
   let partnerId = parseInt(this.getAttribute("data-id"));
    // Hiển thị hộp thoại xác nhận xoá bằng SweetAlert2
    Swal.fire({
      title: "Xác nhận",
      text: "Bạn có chắc muốn xoá đối tác này?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xoá",
      cancelButtonText: "Huỷ"
    }).then(result => {
      if (result.isConfirmed) {
        // Thực hiện xoá nếu người dùng xác nhận
       partnerList = partnerList.filter(p => p.id !== partnerId);
      localStorage.setItem("partnerList", JSON.stringify(partnerList));
      renderPartner(getFilteredAccounts());
        Swal.fire("Đã xoá!", "Đối tác đã được xoá.", "success");
      }
    });
  });
});


  // Gán sự kiện sửa
  document.querySelectorAll(".btnEdit").forEach(btn => {
    btn.addEventListener("click", function () {
      let partnerId = parseInt(this.getAttribute("data-id"));
      let partner = partnerList.find(p => p.id === partnerId);


      if (partner) {
        document.getElementById("editPartnerModal").setAttribute("data-edit-id", partnerId);
        document.querySelector("#edit-partner-name").value = partner.namePartner;
        document.querySelector("#edit-Address").value = partner.address;
        document.querySelector("#edit-website").value = partner.website;
        document.querySelector("#edit-hotline").value = partner.hotline;
        document.querySelector("#edit-email").value = partner.emailPartner;




        const select = document.querySelector("#edit-specialized");
        Array.from(select.options).forEach(option => {
          option.selected = partner.specialized.includes(option.value);
        });


        document.getElementById("editPartnerModal").style.display = "block";
      }
    });
  });


  renderPagination(list);
}


// Phân trang
function renderPagination(list = partnerList) {
  let totalPage = Math.ceil(list.length / recordsPerPage);
  document.querySelector("#total-page").textContent = totalPage || 1;
  document.querySelector("#number-page").textContent = currentPage;


  document.querySelector("#btnPrev").disabled = currentPage <= 1;
  document.querySelector("#btnNext").disabled = currentPage >= totalPage;
}


document.querySelector("#btnPrev").addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    renderPartner(getFilteredAccounts());
  }
});


document.querySelector("#btnNext").addEventListener("click", () => {
  let totalPage = Math.ceil(getFilteredAccounts().length / recordsPerPage);
  if (currentPage < totalPage) {
    currentPage++;
    renderPartner(getFilteredAccounts());
  }
});


// Đóng modal edit
document.querySelector("#btn-close").addEventListener("click", () => {
  document.getElementById("editPartnerModal").style.display = "none";
});
document.querySelector("#btn-cancel-edit").addEventListener("click", () => {
  document.getElementById("editPartnerModal").style.display = "none";
});



// Submit chỉnh sửa
document.querySelector("#btn-submit-edit").addEventListener("click", function () {
  let partnerId = parseInt(document.getElementById("editPartnerModal").getAttribute("data-edit-id"));
  let partnerIndex = partnerList.findIndex(p => p.id === partnerId);


  let isValid = true;


  let name = document.querySelector("#edit-partner-name").value.trim();
  let address = document.querySelector("#edit-Address").value.trim();
  let website = document.querySelector("#edit-website").value.trim();
  let hotline = document.querySelector("#edit-hotline").value.trim();
  let email = document.querySelector("#edit-email").value.trim();


  // Clear previous error messages
  document.querySelector(".error-name-edit").textContent = "";
  document.querySelector(".error-address-edit").textContent = "";
  document.querySelector(".error-url-edit").textContent = "";
  document.querySelector(".error-hotline-edit").textContent = "";
  document.querySelector(".error-email-edit").textContent = "";


  // Validation
  if (name === "") {
    document.querySelector(".error-name-edit").textContent = "Tên đối tác không được để trống.";
    isValid = false;
  }


  if (address === "") {
    document.querySelector(".error-address-edit").textContent = "Địa chỉ không được để trống.";
    isValid = false;
  }


  if (website === "" || !/^https?:\/\/[\w\-]+(\.[\w\-]+)+[/#?]?.*$/.test(website)) {
    document.querySelector(".error-url-edit").textContent = "Website không hợp lệ.";
    isValid = false;
  }


  if (hotline === "" || !/^\d{8,11}$/.test(hotline)) {
    document.querySelector(".error-hotline-edit").textContent = "Hotline không hợp lệ.";
    isValid = false;
  }


  if (email === "" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    document.querySelector(".error-email-edit").textContent = "Email không hợp lệ.";
    isValid = false;
  }


  // Nếu hợp lệ mới cập nhật
  if (isValid && partnerIndex !== -1) {
    partnerList[partnerIndex].namePartner = name;
    partnerList[partnerIndex].address = address;
    partnerList[partnerIndex].website = website;
    partnerList[partnerIndex].hotline = hotline;
    partnerList[partnerIndex].emailPartner = email;
    partnerList[partnerIndex].specialized = Array.from(document.querySelector("#edit-specialized").selectedOptions).map(opt => opt.value);


    localStorage.setItem("partnerList", JSON.stringify(partnerList));


    renderPartner(getFilteredAccounts());
    document.getElementById("editPartnerModal").style.display = "none";
    showAlert("success", "Cập nhật đối tác thành công!");
  }
});




// Khởi tạo render ban đầu
renderPartner(getFilteredAccounts());


function showAlert(type, message) {
  Swal.fire({
    title: type === 'success' ? 'Thành công' : 'Lỗi',
    text: message,
    icon: type,
    confirmButtonText: 'OK',
    timer: 4000,
    timerProgressBar: true,
    position: 'center'
  });
}


function exportToExcel() {
  // Chuyển data sang định dạng SheetJS
  const worksheet = XLSX.utils.json_to_sheet(partnerList);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Danh sách");


  // Xuất file
  XLSX.writeFile(workbook, "danh_sach_doi_tac.xlsx");
}




document.querySelector(".excel").addEventListener("click", function (e) {
  e.preventDefault(); // Ngăn chặn chuyển hướng khi bấm <a>
  exportToExcel();
});



function resetAddPartnerForm() {
  // Reset input text và email
  document.getElementById('partner-name').value = '';
  document.getElementById('Address').value = '';
  document.getElementById('website').value = '';
  document.getElementById('hotline').value = '';
  document.getElementById('emailPartner').value = '';

  // Reset input file
  document.getElementById('imgPartner').value = '';

  // Reset select multiple
  const select = document.getElementById('specialized');
  for (let option of select.options) {
    option.selected = false;
  }

  // Reset các thông báo lỗi
  const errorElements = document.querySelectorAll(
    '.error-name, .error-address, .error-url, .error-hotline, .error-email'
  );
  errorElements.forEach(el => el.textContent = '');

  // Reset avatar nếu cần
  document.querySelector('.icon-upload-img').src = '../assets/images/Avatar-1.png';
}
