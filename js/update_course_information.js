document.addEventListener('DOMContentLoaded', function() {
  // Lấy ID từ URL
  const urlParams = new URLSearchParams(window.location.search);
  const courseId = urlParams.get('id');
  console.log('Course ID:', courseId);

  // Kiểm tra courseId
  if (!courseId) {
    console.error('Không có courseId trong URL');
    Swal.fire({
      title: 'Lỗi!',
      text: 'Không tìm thấy ID khóa học. Vui lòng quay lại trang trước.',
      icon: 'error',
      confirmButtonText: 'OK',
    }).then(() => {
      window.location.href = '../pages/elearning.html';
    });
    return;
  }

  // Các phần tử DOM
  const courseName = document.getElementById('course-name');
  const studyObject = document.getElementById('study-object');
  const major = document.getElementById('major');
  const organization = document.getElementById('organization');
  const description = document.getElementById('description');
  const skillsContainer = document.getElementById('skills-container');
  const courseCost = document.getElementById('course-cost');
  const addSkillBtn = document.getElementById('add-skill-course');
  const btnSave = document.querySelector('.btn-save');
  const btnCancel = document.querySelector('.btn-cancel');
  const courseBanner = document.getElementById('course-banner');
  const home = document.querySelector("#home");

  // Kiểm tra DOM
  if (!courseName || !studyObject || !major || !organization || !description || !skillsContainer || !courseCost || !addSkillBtn || !btnSave || !btnCancel || !courseBanner || !home) {
    console.error('Một hoặc nhiều phần tử DOM không tồn tại');
    Swal.fire({
      title: 'Lỗi!',
      text: 'Lỗi giao diện, vui lòng kiểm tra lại HTML.',
      icon: 'error',
      confirmButtonText: 'OK'
    });
    return;
  }

  // Lấy dữ liệu khóa học từ localStorage
  const listCourseOnline = JSON.parse(localStorage.getItem('listCourseOnline')) || [];
  console.log('Courses:', listCourseOnline);
  const course = listCourseOnline.find(c => c.id === courseId);
  console.log('Course:', course);

  // Hàm tạo ô input kỹ năng
  function createSkillInput(skill = '') {
    const skillDiv = document.createElement('div');
    skillDiv.className = 'skill-item';

    const skillInput = document.createElement('input');
    skillInput.type = 'text';
    skillInput.value = skill;
    skillInput.className = 'skill-input';
    skillInput.placeholder = 'Nhập kỹ năng';

    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove-skill';
    removeBtn.innerHTML = '✖';
    removeBtn.addEventListener('click', () => {
      skillDiv.remove();
    });

    skillDiv.appendChild(skillInput);
    if (skillsContainer.children.length > 0 || skill) {
      skillDiv.appendChild(removeBtn);
    }

    return skillDiv;
  }

  // Điền thông tin khóa học vào form
  if (course) {
    courseName.value = course.courseName || '';
    studyObject.value = course.studyObject || '';
    major.value = course.major || 'Công nghệ thông tin';
    organization.value = course.organization || 'Rikkei Academy';
    description.value = course.description || '';
    courseCost.value = course.courseCost || '';

    if (course.banner) {
      courseBanner.src = course.banner;
    }

    skillsContainer.innerHTML = '';
    if (course.skills && course.skills.length > 0) {
      course.skills.forEach(skill => {
        skillsContainer.appendChild(createSkillInput(skill));
      });
    } else {
      skillsContainer.appendChild(createSkillInput());
    }
  } else {
    console.error('Không tìm thấy khóa học với ID:', courseId);
    Swal.fire({
      title: 'Lỗi!',
      text: 'Không tìm thấy khóa học. Vui lòng kiểm tra lại.',
      icon: 'error',
      confirmButtonText: 'OK'
    }).then(() => {
      window.location.href = '../pages/elearning.html';
    });
    return;
  }

  // Gán href cho các liên kết trong sidebar
  const faqLink = document.querySelector('.block-link a[href="../pages/FAQ.html"]');
  const studentLink = document.querySelector('.block-link a[href="../pages/update_course_student.html"]');
  const programLink = document.querySelector('.block-link a[href="../pages/Curriculum.html"]'); // Liên kết "Chương trình học"
  if (faqLink) {
    faqLink.href = `../pages/FAQ.html?id=${courseId}`;
  } else {
    console.warn('Không tìm thấy liên kết FAQ trong sidebar');
  }
  if (studentLink) {
    studentLink.href = `../pages/update_course_student.html?id=${courseId}`;
  } else {
    console.warn('Không tìm thấy liên kết Học viên trong sidebar');
  }
  if (programLink) {
    programLink.href = `../pages/Curriculum.html?id=${courseId}`; // Giả định có trang program.html
  } else {
    console.warn('Không tìm thấy liên kết Chương trình học trong sidebar');
  }

  home.addEventListener('click', function() {
    window.location.href = `../pages/course_details.html?id=${courseId}`;
  });

  addSkillBtn.addEventListener('click', function() {
    skillsContainer.appendChild(createSkillInput());
  });

  btnCancel.addEventListener('click', function() {
    window.location.href = `../pages/course_details.html?id=${courseId}`;
  });

  btnSave.addEventListener('click', function() {
    const updatedCourse = {
      id: courseId,
      courseName: courseName.value.trim(),
      studyObject: studyObject.value.trim(),
      major: major.value,
      organization: organization.value,
      description: description.value.trim(),
      skills: Array.from(skillsContainer.querySelectorAll('.skill-input'))
        .map(input => input.value.trim())
        .filter(skill => skill !== ''),
      courseCost: courseCost.value.trim(),
      banner: courseBanner.src,
      hoursLearning: course.hoursLearning || ''
    };

    if (!updatedCourse.courseName) {
      Swal.fire({
        title: 'Lỗi!',
        text: 'Vui lòng nhập tên khóa học.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      courseName.focus();
      return;
    }
    if (!updatedCourse.studyObject) {
      Swal.fire({
        title: 'Lỗi!',
        text: 'Vui lòng nhập đối tượng học.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      studyObject.focus();
      return;
    }
    if (!updatedCourse.major) {
      Swal.fire({
        title: 'Lỗi!',
        text: 'Vui lòng chọn ngành nghề.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      major.focus();
      return;
    }
    if (!updatedCourse.organization) {
      Swal.fire({
        title: 'Lỗi!',
        text: 'Vui lòng chọn trung tâm.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      organization.focus();
      return;
    }
    if (!updatedCourse.description) {
      Swal.fire({
        title: 'Lỗi!',
        text: 'Vui lòng nhập mô tả khóa học.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      description.focus();
      return;
    }
    if (updatedCourse.skills.length === 0) {
      Swal.fire({
        title: 'Lỗi!',
        text: 'Vui lòng thêm ít nhất một kỹ năng.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      skillsContainer.querySelector('.skill-input').focus();
      return;
    }
    if (!updatedCourse.courseCost || isNaN(updatedCourse.courseCost) || updatedCourse.courseCost <= 0) {
      Swal.fire({
        title: 'Lỗi!',
        text: 'Vui lòng nhập mức giá hợp lệ.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      courseCost.focus();
      return;
    }

    const updatedCourses = listCourseOnline.map(c => (c.id === courseId ? updatedCourse : c));
    localStorage.setItem('listCourseOnline', JSON.stringify(updatedCourses));

    Swal.fire({
      title: 'Thành công!',
      text: 'Cập nhật khóa học thành công!',
      icon: 'success',
      confirmButtonText: 'OK'
    }).then(() => {
      window.location.href = `../pages/course_details.html?id=${courseId}`;
    });
  });
});