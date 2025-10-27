document.addEventListener('DOMContentLoaded', function () {
  // Kiểm tra SweetAlert2
  if (typeof Swal === 'undefined') {
    console.error('SweetAlert2 không được tải. Vui lòng kiểm tra script.');
    return;
  }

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
  const mainContent = document.querySelector('.main-content .body');
  const btnAdd = document.querySelector('.btn-add');
  const btnSave = document.querySelector('.btn-save');
  const btnCancel = document.querySelector('.btn-cancel');
  const home = document.querySelector('.list-header p:first-child');

  // Kiểm tra DOM
  if (!mainContent || !btnAdd || !btnSave || !btnCancel || !home) {
    console.error('Một hoặc nhiều phần tử DOM không tồn tại');
    Swal.fire({
      title: 'Lỗi!',
      text: 'Lỗi giao diện, vui lòng kiểm tra lại HTML.',
      icon: 'error',
      confirmButtonText: 'OK',
    });
    return;
  }

  // Lấy dữ liệu khóa học từ localStorage
  const listCourseOnline = JSON.parse(localStorage.getItem('listCourseOnline')) || [];
  console.log('Courses:', listCourseOnline);
  let course = listCourseOnline.find((c) => c.id === courseId);
  console.log('Course:', course);

  // Nếu không tìm thấy khóa học
  if (!course) {
    console.error('Không tìm thấy khóa học với ID:', courseId);
    Swal.fire({
      title: 'Lỗi!',
      text: 'Không tìm thấy khóa học. Vui lòng kiểm tra lại.',
      icon: 'error',
      confirmButtonText: 'OK',
    }).then(() => {
      window.location.href = '../pages/elearning.html';
    });
    return;
  }

  // Khởi tạo mảng FAQs nếu chưa có
  if (!course.faqs) {
    course.faqs = [];
  }

  // Hàm tạo khối FAQ
  function createFAQBlock(faq = { question: '', answer: '' }) {
    const blockInfo = document.createElement('div');
    blockInfo.className = 'block-info';

    const blockLeft = document.createElement('div');
    blockLeft.className = 'block-left';
    blockLeft.innerHTML = `<img src="../assets/icons/icon-info.png" alt="" />`;

    const blockRight = document.createElement('div');
    blockRight.className = 'block-right';

    const inputInfo = document.createElement('div');
    inputInfo.className = 'input-info';
    inputInfo.innerHTML = `
      <label for="">Tên câu hỏi</label>
      <input type="text" value="${faq.question}" placeholder="Nhập câu hỏi" />
    `;

    const describe = document.createElement('div');
    describe.className = 'describe';
    describe.innerHTML = `
      <label for="">Trả lời</label>
      <textarea placeholder="Nhập câu trả lời">${faq.answer}</textarea>
    `;

    const btnDelete = document.createElement('button');
    btnDelete.className = 'btn-delete';
    btnDelete.innerHTML = `<img src="../assets/icons/trash.png" alt="" /> Xóa đầu mục`;
    btnDelete.addEventListener('click', () => {
      blockInfo.remove();
      updateFAQCount();
    });

    blockRight.appendChild(inputInfo);
    blockRight.appendChild(describe);
    blockRight.appendChild(btnDelete);
    blockInfo.appendChild(blockLeft);
    blockInfo.appendChild(blockRight);

    return blockInfo;
  }

  // Hàm cập nhật số lượng FAQ
  function updateFAQCount() {
    const faqCount = mainContent.querySelectorAll('.block-info').length;
    document.querySelector('.number-programme').textContent = faqCount;
  }

  // Điền danh sách FAQ
  function renderFAQs() {
    mainContent.innerHTML = '';
    if (course.faqs && course.faqs.length > 0) {
      course.faqs.forEach((faq) => {
        mainContent.appendChild(createFAQBlock(faq));
      });
    } else {
      mainContent.appendChild(createFAQBlock());
    }
    updateFAQCount();
  }

  // Gọi hàm renderFAQs để hiển thị FAQ ban đầu
  renderFAQs();

  // Gán href cho các liên kết trong sidebar
  const faqLink = document.querySelector('.block-link-input a');
  const infoLink = document.querySelector('.sidebar a[href="../pages/Update_course_information.html"]');
  const studentLink = document.querySelector('.block-link a[href="../pages/update_course_student.html"]');
  const programLink = document.querySelector('.block-link a[href="../pages/Curriculum.html"]');
  if (faqLink) {
    faqLink.href = `../pages/FAQ.html?id=${courseId}`;
  } else {
    console.warn('Không tìm thấy liên kết FAQ trong sidebar');
  }
  if (infoLink) {
    infoLink.href = `../pages/Update_course_information.html?id=${courseId}`;
  } else {
    console.warn('Không tìm thấy liên kết Thông tin chung trong sidebar');
  }
  if (studentLink) {
    studentLink.href = `../pages/update_course_student.html?id=${courseId}`;
  } else {
    console.warn('Không tìm thấy liên kết Học viên trong sidebar');
  }
  if (programLink) {
    programLink.href = `../pages/Curriculum.html?id=${courseId}`;
  } else {
    console.warn('Không tìm thấy liên kết Chương trình học trong sidebar');
  }

  // Sự kiện thêm FAQ
  btnAdd.addEventListener('click', function () {
    mainContent.appendChild(createFAQBlock());
    updateFAQCount();
  });

  // Sự kiện hủy
  btnCancel.addEventListener('click', function () {
    window.location.href = `../pages/course_details.html?id=${courseId}`;
  });

  // Sự kiện quay về danh sách khóa học
  home.addEventListener('click', function () {
    window.location.href = `../pages/course_details.html?id=${courseId}`;
  });

  // Sự kiện lưu cập nhật
  btnSave.addEventListener('click', function () {
    const faqBlocks = mainContent.querySelectorAll('.block-info');
    const updatedFAQs = Array.from(faqBlocks)
      .map((block) => {
        const question = block.querySelector('input').value.trim();
        const answer = block.querySelector('textarea').value.trim();
        if (question && answer) {
          return { question, answer };
        }
        return null;
      })
      .filter((faq) => faq !== null);

    if (updatedFAQs.length === 0) {
      Swal.fire({
        title: 'Lỗi!',
        text: 'Vui lòng thêm ít nhất một câu hỏi FAQ hợp lệ.',
        icon: 'error',
        confirmButtonText: 'OK',
      });
      return;
    }

    for (let faq of updatedFAQs) {
      if (!faq.question) {
        Swal.fire({
          title: 'Lỗi!',
          text: 'Tất cả các câu hỏi phải được điền.',
          icon: 'error',
          confirmButtonText: 'OK',
        });
        return;
      }
      if (!faq.answer) {
        Swal.fire({
          title: 'Lỗi!',
          text: 'Tất cả các câu trả lời phải được điền.',
          icon: 'error',
          confirmButtonText: 'OK',
        });
        return;
      }
    }

    course.faqs = updatedFAQs;
    const updatedCourses = listCourseOnline.map((c) => (c.id === courseId ? course : c));
    localStorage.setItem('listCourseOnline', JSON.stringify(updatedCourses));

    Swal.fire({
      title: 'Thành công!',
      text: 'Cập nhật FAQ thành công!',
      icon: 'success',
      confirmButtonText: 'OK',
    }).then(() => {
      window.location.href = `../pages/course_details.html?id=${courseId}`;
    });
  });
});