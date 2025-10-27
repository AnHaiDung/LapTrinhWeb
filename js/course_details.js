document.addEventListener('DOMContentLoaded', function() {
  // Lấy ID từ URL
  const urlParams = new URLSearchParams(window.location.search);
  const courseId = urlParams.get('id');

  // Các phần tử DOM cần cập nhật
  const courseTitle = document.getElementById('course-title');
  const courseCode = document.getElementById('course-code');
  const studyObject = document.getElementById('study-object');
  const courseCost = document.getElementById('course-cost');
  const major = document.getElementById('major');
  const organization = document.getElementById('organization');
  const description = document.getElementById('description');
  const skillsList = document.getElementById('skills-list');
  const courseBanner = document.getElementById('course-banner');
  const updateButton = document.querySelector('.btn-add-account');
  const home = document.querySelector("#home");

  // Lấy dữ liệu khóa học từ localStorage
  const listCourseOnline = JSON.parse(localStorage.getItem('listCourseOnline')) || [];
  const course = listCourseOnline.find(course => course.id === courseId);

  let userLogin = JSON.parse(localStorage.getItem("userLogin")) || [];


  let nameUser = document.querySelector("#name-user-login");
  let emailUser = document.querySelector("#email-user-login");
  let imgUser = document.querySelector("#img-user-login");
  nameUser.textContent = userLogin.fullname;
  emailUser.textContent = userLogin.email;
  imgUser.src = userLogin.imgUser || "../assets/images/avatar-login.png";

  // Hiển thị thông tin khóa học
  if (course) {
    courseTitle.textContent = course.courseName;
    courseCode.textContent = course.id; // Sử dụng trực tiếp ID (ví dụ: TK00001)
    studyObject.textContent = course.studyObject;
    courseCost.textContent = `${parseInt(course.courseCost).toLocaleString('vi-VN')} VND`;
    major.textContent = course.major;
    organization.textContent = course.organization;
    description.textContent = course.description;

    skillsList.innerHTML = '';
    course.skills.forEach(skill => {
      const li = document.createElement('li');
      li.textContent = skill;
      skillsList.appendChild(li);
    });

    if (course.banner) {
      courseBanner.src = course.banner;
    }
  } else {
    courseTitle.textContent = 'Không tìm thấy khóa học';
    courseCode.textContent = 'N/A';
    studyObject.textContent = 'N/A';
    courseCost.textContent = 'N/A';
    major.textContent = 'N/A';
    organization.textContent = 'N/A';
    description.textContent = 'Không có thông tin mô tả.';
    skillsList.innerHTML = '<li>Không có kỹ năng nào.</li>';
  }

  home.addEventListener('click', function() {
    window.location.href = `../pages/elearning.html?id=${courseId}`;
  });

  // Sự kiện cho nút "Cập nhật thông tin"
  if (updateButton) {
    updateButton.addEventListener('click', function() {
      if (courseId) {
        window.location.href = `../pages/Update_course_information.html?id=${courseId}`;
      }
    });
  }
});