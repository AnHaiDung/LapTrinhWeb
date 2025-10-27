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
  const tableBody = document.querySelector('.user-table tbody');
  const btnSave = document.querySelector('.btn-save');
  const btnCancel = document.querySelector('.btn-cancel');
  const home = document.querySelector('.list-header p:first-child');
  const btnBack = document.querySelector('.page-btn.prev');
  const btnNext = document.querySelector('.page-btn.next');
  const pageInfo = document.querySelector('.page-info');
  const btnAddStudent = document.querySelector('.add-studen');
  const studentCountElement = document.querySelector('.number-studen');
  const modal = document.getElementById('addStudentModal');
  const closeModal = document.querySelector('.close-modal');
  const btnCancelModal = document.querySelector('.btn-cancel-modal');
  const btnSaveModal = document.querySelector('.btn-save-modal');
  const studentIdInput = document.getElementById('student-id');
  const studentNameInput = document.getElementById('student-name');
  const studentEmailInput = document.getElementById('student-email');

  // Lấy dữ liệu khóa học từ localStorage
  const listCourseOnline = JSON.parse(localStorage.getItem('listCourseOnline')) || [];
  console.log('Courses:', listCourseOnline);
  let course = listCourseOnline.find((c) => c.id === courseId);
  console.log('Course:', course);

  // Lấy danh sách tài khoản từ localStorage
  const accounts = JSON.parse(localStorage.getItem('accounts')) || [];
  console.log('Accounts:', accounts);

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

  // Khởi tạo mảng learner nếu chưa có
  if (!course.learner) {
    course.learner = [];
  }

  // Phân trang
  let currentPage = 1;
  const studentsPerPage = 10;
  let selectedStudent = null; // Biến để lưu học viên đang được sửa

  // Hàm tạo hàng học viên
  function createStudentRow(student) {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td><input type="checkbox" /></td>
      <td>${student.id}</td>
      <td class="td-name">
        <img class="avt" src="../assets/images/Avatar-students.png" alt="">
        ${student.name}
      </td>
      <td>${student.email}</td>
      <td class="actions">
        <img src="../assets/icons/trash-icon.png" alt="Xoá" title="Xoá" class="delete-student" />
        <img src="../assets/icons/pen.png" alt="Sửa" title="Sửa" class="edit-student" />
      </td>
    `;

    row.querySelector('.delete-student').addEventListener('click', () => {
      Swal.fire({
        title: 'Xác nhận xóa',
        text: `Bạn có chắc muốn xóa học viên ${student.name}?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Xóa',
        cancelButtonText: 'Hủy',
      }).then((result) => {
        if (result.isConfirmed) {
          course.learner = course.learner.filter((s) => s.id !== student.id);
          updateLocalStorage();
          renderStudents();
          Swal.fire({
            title: 'Thành công!',
            text: 'Xóa học viên thành công!',
            icon: 'success',
            confirmButtonText: 'OK',
          });
        }
      });
    });

    row.querySelector('.edit-student').addEventListener('click', () => {
      selectedStudent = student;
      modal.style.display = 'block';
      studentIdInput.value = student.id;
      studentIdInput.disabled = true; // Không cho sửa mã học viên
      studentNameInput.value = student.name;
      studentEmailInput.value = student.email;
      modal.querySelector('.modal-header h2').textContent = 'Sửa học viên';
    });

    return row;
  }

  // Hàm render danh sách học viên
  function renderStudents() {
    tableBody.innerHTML = '';
    const start = (currentPage - 1) * studentsPerPage;
    const end = start + studentsPerPage;
    const studentsToShow = course.learner.slice(start, end);

    if (studentsToShow.length === 0) {
      const emptyRow = document.createElement('tr');
      emptyRow.innerHTML = `<td colspan="5" style="text-align: center;">Không có học viên nào.</td>`;
      tableBody.appendChild(emptyRow);
    } else {
      studentsToShow.forEach((student) => {
        tableBody.appendChild(createStudentRow(student));
      });
    }

    const totalPages = Math.ceil(course.learner.length / studentsPerPage);
    pageInfo.textContent = `Trang ${currentPage} trong ${totalPages || 1}`;

    if (btnBack && btnNext) {
      btnBack.style.pointerEvents = currentPage === 1 ? 'none' : 'auto';
      btnNext.style.pointerEvents = currentPage >= totalPages ? 'none' : 'auto';
      btnBack.style.opacity = currentPage === 1 ? '0.5' : '1';
      btnNext.style.opacity = currentPage >= totalPages ? '0.5' : '1';
    } else {
      console.error('btnBack hoặc btnNext không tồn tại');
    }

    // Cập nhật số lượng học viên
    studentCountElement.textContent = course.learner.length;

    // Cập nhật số lượng học viên trong sidebar
    const sidebarCountElement = document.querySelector('.block-link.active div');
    if (sidebarCountElement) {
      sidebarCountElement.textContent = course.learner.length;
    }
  }

  // Hàm cập nhật localStorage
  function updateLocalStorage() {
    const updatedCourses = listCourseOnline.map((c) => (c.id === courseId ? course : c));
    localStorage.setItem('listCourseOnline', JSON.stringify(updatedCourses));
    console.log('Updated listCourseOnline:', JSON.parse(localStorage.getItem('listCourseOnline')));
  }

  // Gán href cho các liên kết trong sidebar
  const faqLink = document.querySelector('.block-link a[href="../pages/FAQ.html"]');
  const infoLink = document.querySelector('.sidebar a[href="../pages/Update_course_information.html"]');
  const studentLink = document.querySelector('.block-link.active a[href="../pages/update_course_student.html"]');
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

  // Sự kiện mở modal thêm học viên
  btnAddStudent.addEventListener('click', () => {
    selectedStudent = null;
    modal.style.display = 'block';
    studentIdInput.value = '';
    studentIdInput.disabled = false; // Cho phép nhập mã khi thêm mới
    studentNameInput.value = '';
    studentEmailInput.value = '';
    modal.querySelector('.modal-header h2').textContent = 'Thêm học viên';
  });

  // Sự kiện đóng modal
  closeModal.addEventListener('click', () => {
    modal.style.display = 'none';
  });

  btnCancelModal.addEventListener('click', () => {
    modal.style.display = 'none';
  });

  // Sự kiện lưu học viên từ modal
  btnSaveModal.addEventListener('click', () => {
    const id = studentIdInput.value.trim();
    const name = studentNameInput.value.trim() || 'Không có tên'; // Đặt mặc định nếu không nhập tên
    const email = studentEmailInput.value.trim();

    console.log('Input values:', { id, email, name });

    // Kiểm tra dữ liệu hợp lệ
    if (!id) {
      Swal.fire({
        title: 'Lỗi!',
        text: 'Vui lòng nhập mã học viên.',
        icon: 'error',
        confirmButtonText: 'OK',
      });
      return;
    }
    if (!email || !email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      Swal.fire({
        title: 'Lỗi!',
        text: 'Vui lòng nhập email hợp lệ.',
        icon: 'error',
        confirmButtonText: 'OK',
      });
      return;
    }

    // Chuẩn hóa dữ liệu đầu vào
    const inputId = id.toString().trim();
    const inputEmail = email.toLowerCase().trim();

    // Kiểm tra học viên có tồn tại trong danh sách tài khoản không (chỉ kiểm tra id và email)
    const accountExists = accounts.some(account => {
      const accountId = account.id ? account.id.toString().trim() : '';
      const accountEmail = account.email ? account.email.toLowerCase().trim() : '';
      const matchId = accountId === inputId;
      const matchEmail = accountEmail === inputEmail;
      console.log(`Checking account:`, { accountId, accountEmail, matchId, matchEmail });
      return matchId && matchEmail;
    });

    if (!accountExists) {
      Swal.fire({
        title: 'Lỗi!',
        text: 'Học viên không tồn tại trong danh sách tài khoản. Vui lòng kiểm tra lại mã học viên và email.',
        icon: 'error',
        confirmButtonText: 'OK',
      });
      return;
    }

    // Kiểm tra accountType phải là "Sinh viên"
    if (!accountExists.accountType || accountExists.accountType !== 'Sinh viên') {
      Swal.fire({
        title: 'Lỗi!',
        text: 'Tài khoản này không phải là học viên (Sinh viên).',
        icon: 'error',
        confirmButtonText: 'OK',
      });
      return;
    }

    if (selectedStudent) {
      // Chế độ sửa
      if (selectedStudent.id !== id && course.learner.some((student) => student.id === id)) {
        Swal.fire({
          title: 'Lỗi!',
          text: 'Mã học viên đã tồn tại trong khóa học.',
          icon: 'error',
          confirmButtonText: 'OK',
        });
        return;
      }
      selectedStudent.id = id;
      selectedStudent.name = name;
      selectedStudent.email = email;
    } else {
      // Chế độ thêm mới
      if (course.learner.some((student) => student.id === id)) {
        Swal.fire({
          title: 'Lỗi!',
          text: 'Mã học viên đã tồn tại trong khóa học.',
          icon: 'error',
          confirmButtonText: 'OK',
        });
        return;
      }
      course.learner.push({ id, name, email });
    }

    updateLocalStorage();
    renderStudents();
    modal.style.display = 'none';

    Swal.fire({
      title: 'Thành công!',
      text: selectedStudent ? 'Sửa học viên thành công!' : 'Thêm học viên thành công!',
      icon: 'success',
      confirmButtonText: 'OK',
    });
    selectedStudent = null;
  });

  // Sự kiện phân trang
  btnBack.addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage--;
      renderStudents();
    }
  });

  btnNext.addEventListener('click', () => {
    const totalPages = Math.ceil(course.learner.length / studentsPerPage);
    if (currentPage < totalPages) {
      currentPage++;
      renderStudents();
    }
  });

  // Sự kiện hủy
  btnCancel.addEventListener('click', () => {
    window.location.href = `../pages/course_details.html?id=${courseId}`;
  });

  // Sự kiện quay về danh sách khóa học
  home.addEventListener('click', () => {
    window.location.href = `../pages/course_details.html?id=${courseId}`;
  });

  // Sự kiện lưu
  btnSave.addEventListener('click', () => {
    updateLocalStorage();
    Swal.fire({
      title: 'Thành công!',
      text: 'Cập nhật danh sách học viên thành công!',
      icon: 'success',
      confirmButtonText: 'OK',
    }).then(() => {
      window.location.href = `../pages/course_details.html?id=${courseId}`;
    });
  });

  // Render danh sách học viên ban đầu
  renderStudents();
});