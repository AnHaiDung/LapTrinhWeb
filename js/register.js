// trang js đăng kí
let form = document.querySelector("#form");

let users = JSON.parse(localStorage.getItem("user")) || [];
let userLogin = JSON.parse(localStorage.getItem("userLogin")) || [];


form.addEventListener("submit", function (event) {
    event.preventDefault(); // Ngăn form gửi đi mặc định
    let name = document.querySelector("#nameInput").value.trim();
    let email = document.querySelector("#inputEmail").value.trim();
    let password = document.querySelector("#inputPassword").value.trim();
    let confirm = document.querySelector('#inputComfirmPassword').value.trim();
    let hasError = false;

    // Các phần tử hiển thị lỗi
    let errorName = document.querySelector("#error-name");
    let errorEmail = document.querySelector("#error-email");
    let errorPassword = document.querySelector("#error-password");
    let errorConfirm = document.querySelector("#error-confirm-password");

    // Reset lỗi trước
    errorName.textContent = "";
    errorEmail.textContent = "";
    errorPassword.textContent = "";
    errorConfirm.textContent = "";

    // Kiểm tra rỗng
    if (!name) {
        errorName.textContent = "Tên không được để trống!";
        errorName.style.color = "red";
        hasError = true;
    }

    if (!email) {
        errorEmail.textContent = "Email không được để trống!";
        errorEmail.style.color = "red";
        hasError = true;
    } else if (!isValidEmail(email)) {
        errorEmail.textContent = "Email không đúng định dạng";
        errorEmail.style.color = "red";
        hasError = true;
    } else if (users.some(user => user.email === email)) {
        errorEmail.textContent = "Email đã được sử dụng";
        errorEmail.style.color = "red";
        hasError = true;
    }

    if (!password) {
        errorPassword.textContent = "Mật khẩu không được để trống!";
        errorPassword.style.color = "red";
        hasError = true;
    } else if (!isStrongPassword(password)) {
        errorPassword.textContent = "Mật khẩu không đủ mạnh (ít nhất 8 ký tự, 1 chữ hoa, 1 số, 1 ký tự đặc biệt)";
        errorPassword.style.color = "red";
        hasError = true;
    }

    if (!confirm) {
        errorConfirm.textContent = "Xác nhận mật khẩu không được để trống!";
        errorConfirm.style.color = "red";
        hasError = true;
    } else if (confirm !== password) {
        errorConfirm.textContent = "Mật khẩu không trùng khớp!";
        errorConfirm.style.color = "red";
        hasError = true;
    }

    // Nếu không có lỗi thì lưu dữ liệu và chuyển trang
    if (!hasError) {
        let newUser = {
            id: Math.ceil(Math.random() * 1000),
            fullname: name,
            email,
            password,
        };

        users.push(newUser);
        localStorage.setItem("user", JSON.stringify(users));
        showAlert('success', 'Đăng ký thành công!');

        setTimeout(() => {
            window.location.href = "login.html";
        }, 2000);

        form.reset();
    }
});


// hàm kiểm tra định dạng email
function isValidEmail(email) {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(com|vn)$/;
    return emailRegex.test(email);
}

// hàm kiểm tra pass
function isStrongPassword(password) {
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(password);
}

  function showAlert(type, message) {
    Swal.fire({
      title: type === 'success' ? 'Thành công' : 'Lỗi',
      text: message,
      icon: type,
      confirmButtonText: 'OK',
      timer: 2000,
      timerProgressBar: true,
      position: 'center'
    });
  }