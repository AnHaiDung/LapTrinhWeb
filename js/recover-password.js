let users = JSON.parse(localStorage.getItem("user")) || [];

let form = document.querySelector("#form");
let inputEmailEl = document.querySelector("#inputEmail");
let inputPasswordEl = document.querySelector("#inputPassword");
let inputPasswordConfirmEl = document.querySelector("#inputPasswordConfirm");

let blockInput = document.querySelector("#block-input-password");
let errorEmail = document.querySelector("#error-email");
let errorPassword = document.querySelector("#error-password");
let errorConfirm = document.querySelector("#error-confirm-password");

form.addEventListener("submit", function (e) {
    e.preventDefault();

    let inputEmail = inputEmailEl.value.trim();
    let inputPassword = inputPasswordEl.value.trim();
    let inputPasswordConfirm = inputPasswordConfirmEl.value.trim();
    let hasError = false;

    // Tìm user
    let foundUser = users.find(user => user.email === inputEmail);

    if (foundUser) {
        blockInput.style.display = "block";
        errorEmail.textContent = "";
    }
    else if (!inputEmail) {
        errorEmail.textContent = "Vui lòng nhập Email....!";
        errorEmail.style.color = "red";
        hasError = true;
    } else if (!isValidEmail(inputEmail)) {
        errorEmail.textContent = "Email không đúng định dạng";
        errorEmail.style.color = "red";
        hasError = true;
    }
    else {
        errorEmail.textContent = "Không tìm thấy Email";
        errorEmail.style.color = "red";
        blockInput.style.display = "none";
        return; // Dừng luôn nếu không có email
    }

    // Kiểm tra mật khẩu
    if (!inputPassword) {
        errorPassword.textContent = "Mật khẩu không được để trống!";
        errorPassword.style.color = "red";
        hasError = true;
    } else if (!isStrongPassword(inputPassword)) {
        errorPassword.textContent = "Mật khẩu không đủ mạnh (ít nhất 8 ký tự, 1 chữ hoa, 1 số, 1 ký tự đặc biệt)";
        errorPassword.style.color = "red";
        hasError = true;
    } else {
        errorPassword.textContent = "";
    }

    if (!inputPasswordConfirm) {
        errorConfirm.textContent = "Xác nhận mật khẩu không được để trống!";
        errorConfirm.style.color = "red";
        hasError = true;
    } else if (inputPasswordConfirm !== inputPassword) {
        errorConfirm.textContent = "Mật khẩu không trùng khớp!";
        errorConfirm.style.color = "red";
        hasError = true;
    } else {
        errorConfirm.textContent = "";
    }

    if (!hasError) {
        // Lưu mật khẩu vào user
        foundUser.password = inputPassword;

        // Lưu lại vào localStorage
        localStorage.setItem("user", JSON.stringify(users));

        showAlert('success', 'Cập nhật mật khẩu thành công!');

        setTimeout(() => {
            window.location.href = "login.html";
        }, 2000);

        form.reset();
    }
});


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

function isStrongPassword(password) {
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(password);
}

function isValidEmail(email) {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(com|vn)$/;
    return emailRegex.test(email);
}