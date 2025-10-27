// Lấy form đăng nhập
let form = document.querySelector("#form");

// Lấy danh sách người dùng từ localStorage (hoặc rỗng nếu chưa có ai)
let user = JSON.parse(localStorage.getItem("user")) || [];
let userLogin = JSON.parse(localStorage.getItem("userLogin")) || [];

let hasError = false; // Biến kiểm tra có lỗi hay không


  function showAlert(type, message) {
    Swal.fire({
      title: type === 'success' ? 'Thành công' : 'Lỗi',
      text: message,
      icon: type,
      confirmButtonText: 'OK',
      timer: 1000,
      timerProgressBar: true,
      position: 'center'
    });
  }

form.addEventListener("submit", function (event) {
    event.preventDefault();
    let email = document.querySelector("#inputEmail").value.trim();
    let password = document.querySelector("#inputPassword").value.trim();

    let errorEmail = document.querySelector("#error-email");
    let errorPassword = document.querySelector("#error-password");

    // Reset thông báo lỗi
    errorEmail.textContent = "";
    errorPassword.textContent = "";
    hasError = false;

    if (!email) {
        errorEmail.textContent = "Email không được để trống !";
        errorEmail.style.color = "red";
        hasError = true;
    } else if (!isValidEmail(email)) {
        errorEmail.textContent = "Email không đúng định dạng";
        errorEmail.style.color = "red";
        hasError = true;
    }

    if (!password) {
        errorPassword.textContent = "Mật khẩu không được để trống !";
        errorPassword.style.color = "red";
        hasError = true;
    }

    if (!hasError) {
        let foundUser = user.find(user => user.email === email);
        if (foundUser && foundUser.password === password) {
            let idUserLogin = foundUser.id;
            let Login = {
                email,
                password,
                fullname: foundUser.fullname,
                idUser: idUserLogin,
                statur: true,
            };

            localStorage.setItem("user", JSON.stringify(user));
            localStorage.setItem("userLogin", JSON.stringify(Login));

            showAlert('success', 'Đăng nhập thành công!');

            // Chờ 3 giây rồi chuyển trang
            setTimeout(() => {
                window.location.href = "account.html";
            }, 1000);
        } else {
            errorEmail.textContent = "Email hoặc mật khẩu không đúng!";
            errorPassword.textContent = "Email hoặc mật khẩu không đúng!";
            errorEmail.style.color = "red";
            errorPassword.style.color = "red";
        }
    }
});


// Hàm kiểm tra định dạng email
function isValidEmail(email) {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(com|vn)$/;
    return emailRegex.test(email);
}