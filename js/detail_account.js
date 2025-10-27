let userLogin = JSON.parse(localStorage.getItem("userLogin")) || [];
let listCourseOnline = JSON.parse(localStorage.getItem("listCourseOnline")) || [];
let listCourseOffline = JSON.parse(localStorage.getItem("listCourseOffline")) || [];
let listPartner = JSON.parse(localStorage.getItem("partnerList")) || [];



let nameUser = document.querySelector("#name-user-login");
let emailUser = document.querySelector("#email-user-login");
let imgUser = document.querySelector("#img-user-login");
nameUser.textContent = userLogin.fullname;
emailUser.textContent = userLogin.email;
imgUser.src = userLogin.imgUser || "../assets/images/avatar-login.png";

let home = document.querySelector("#home");

home.addEventListener("click", function () {
  window.location.href = "home_of_partner.html";
})



// Lấy ID từ URL
let params = new URLSearchParams(window.location.search);
let id = params.get("partner");

// Lấy danh sách từ localStorage
let partnerList = JSON.parse(localStorage.getItem("partnerList")) || [];
let partner = partnerList.find(p => p.id == id);

// Hiển thị dữ liệu nếu tìm thấy
if (partner) {
  document.getElementById("partner-id").textContent = "TK" + partner.id;
  document.getElementById("partner-hotline").textContent = partner.hotline;
  document.getElementById("partner-website").textContent = partner.website;
  document.getElementById("partner-address").textContent = partner.address;
  document.getElementById("partner-email").textContent = partner.emailPartner;
  document.getElementById("name-partner").textContent = partner.namePartner;
  document.getElementById("img-partner").textContent = partner.imgPartner;

  // Chuyên ngành có thể là 1 hoặc nhiều giá trị
  const container = document.getElementById("partner-specialized");
  let specializedArr = Array.isArray(partner.specialized)
    ? partner.specialized
    : [partner.specialized]; // chuyển string sang array nếu cần

  specializedArr.forEach(spec => {
    let tag = document.createElement("span");
    tag.className = `tag ${spec}`;
    tag.textContent = spec;
    container.appendChild(tag);
  });
}



let bodyOnlineCourse = document.querySelector("#row-class-online");

function renderOnlineCourse() {
  let numberCourseOnline = document.querySelector("#number-course-online");

    bodyOnlineCourse.innerHTML = ""; // xoá trước khi render lại

let filterCourse = listCourseOnline.filter(course => {
  return course.organization?.toLowerCase() === partner.namePartner?.toLowerCase();
});

numberCourseOnline.textContent = filterCourse.length;


console.log("check course online",filterCourse);



  filterCourse.forEach(course => {
    let card = `
          <div class="course-card">
              <div class="course-header">
                <img src="../assets/images/avatar-12.png" alt="Avatar" class="course-avatar">
                <div class="course-info">
                  <p class="course-title">${course.courseName}</p>
                  <p class="course-subtitle">${course.organization}</p>
                </div>
              </div>
              <ul class="class-status-list">
                <li><img src="../assets/icons/icon-hat1.png" alt="">25 lớp đã hoàn thành</li>
                <li><img src="../assets/icons/BookOpenText.png" alt="">25 lớp đang học</li>
                <li><img src="../assets/icons/icon-hat2.png" alt="">5 lớp sắp khai giảng</li>
              </ul>
              <hr>
              <a href="#">Xem chi tiết</a>
          </div>
    `
    bodyOnlineCourse.innerHTML += card; 
  })
}
renderOnlineCourse();


let bodyOfflineCourse = document.querySelector("#row-class-offline");

function renderOfflineCourse() {
  let numberCourseOnline = document.querySelector("#number-course-offline");

    bodyOfflineCourse.innerHTML = ""; // xoá trước khi render lại

let filterCourse = listCourseOffline.filter(course => {
  return course.center?.toLowerCase() === partner.namePartner?.toLowerCase();
});
console.log("check course offline", filterCourse);


numberCourseOnline.textContent = filterCourse.length;

  filterCourse.forEach(course => {
    let card = `
          <div class="course-card">
              <div class="course-header">
                <img src="../assets/images/avatar-12.png" alt="Avatar" class="course-avatar">
                <div class="course-info">
                  <p class="course-title">${course.name}</p>
                  <p class="course-subtitle">${course.center}</p>
                </div>
              </div>
              <ul class="class-status-list">
                <li><img src="../assets/icons/icon-hat1.png" alt="">25 lớp đã hoàn thành</li>
                <li><img src="../assets/icons/BookOpenText.png" alt="">25 lớp đang học</li>
                <li><img src="../assets/icons/icon-hat2.png" alt="">5 lớp sắp khai giảng</li>
              </ul>
              <hr>
              <a href="#">Xem chi tiết</a>
          </div>
    `
    bodyOfflineCourse.innerHTML += card; 
  })
}
renderOfflineCourse();