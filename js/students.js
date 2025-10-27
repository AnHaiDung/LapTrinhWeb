document.addEventListener('DOMContentLoaded', function() {
  // Lấy courseId từ URL
  const urlParams = new URLSearchParams(window.location.search);
  const courseId = urlParams.get('courseId');

  // Lấy danh sách khóa học từ localStorage
  let listCourseOffline = JSON.parse(localStorage.getItem('listCourseOffline')) || [];

  // Kiểm tra xem courseId hợp lệ và khóa học tồn tại
  const course = listCourseOffline.find(course => course.id === courseId);
  if (!courseId || !course) {
    const tableContainer = document.querySelector('.table-container');
    if (tableContainer) {
      tableContainer.innerHTML = '<h2>Khóa học không tồn tại</h2>';
    }
    console.error('Invalid courseId or course not found:', courseId);
    return;
  }

  // DOM elements
  const addStudentBtn = document.querySelector('.add-studen');
  const btnSave = document.querySelector('.btn-save');
  const btnCancel = document.querySelector('.btn-cancel');
  const tbody = document.querySelector('.user-table tbody');
  const numberStudent = document.querySelector('.number-studen');
  const prevBtn = document.querySelector('.page-btn.prev');
  const nextBtn = document.querySelector('.page-btn.next');
  const pageInfo = document.querySelector('.page-info');
  const modal = document.getElementById('addStudentModal');
  const closeModal = document.querySelector('.close-modal');
  const btnCancelModal = document.querySelector('.btn-cancel-modal');
  const btnSaveModal = document.querySelector('.btn-save-modal');
  const home = document.querySelector("#home");

  // Kiểm tra các phần tử DOM cần thiết
  if (!addStudentBtn || !btnSave || !tbody || !modal) {
    console.error('Một hoặc nhiều phần tử DOM không tồn tại:', {
      addStudentBtn, btnSave, tbody, modal
    });
    return;
  }

  // Load danh sách học viên từ khóa học
  let listStudents = course.students || [];
  let accounts = JSON.parse(localStorage.getItem("accounts")) || [];
  
  // Kiểm tra accounts
  if (!Array.isArray(accounts)) {
    console.warn('Danh sách tài khoản không hợp lệ, khởi tạo mảng rỗng');
    accounts = [];
  }

  let currentPage = 1;
  const itemsPerPage = 5;
  let isEditing = false; // Cờ để xác định thêm hay sửa
  let editingIndex = null; // Lưu chỉ số học viên đang sửa

  // Hàm hiển thị thông báo
  function showAlert(type, message) {
    try {
      const alertDiv = document.createElement('div');
      alertDiv.className = `alert ${type}`;
      alertDiv.textContent = message;
      alertDiv.style.position = 'fixed';
      alertDiv.style.top = '20px';
      alertDiv.style.right = '20px';
      alertDiv.style.padding = '10px 20px';
      alertDiv.style.zIndex = '1000';
      alertDiv.style.borderRadius = '5px';
      alertDiv.style.color = '#fff';
      alertDiv.style.backgroundColor = type === 'success' ? '#28a745' : '#dc3545';
      document.body.appendChild(alertDiv);
      setTimeout(() => alertDiv.remove(), 3000);
    } catch (error) {
      console.error('Lỗi khi hiển thị thông báo:', error);
    }
  }

  // Hàm hiển thị lỗi
  function showError(inputElement, message) {
    if (!inputElement) return;
    inputElement.classList.add('error');
    let errorMessage = inputElement.nextElementSibling;
    if (!errorMessage || !errorMessage.classList.contains('error-message')) {
      errorMessage = document.createElement('div');
      errorMessage.className = 'error-message';
      inputElement.parentNode.appendChild(errorMessage);
    }
    errorMessage.textContent = message;
  }

  // Hàm xóa lỗi
  function clearError(inputElement) {
    if (!inputElement) return;
    inputElement.classList.remove('error');
    const errorMessage = inputElement.nextElementSibling;
    if (errorMessage && errorMessage.classList.contains('error-message')) {
      errorMessage.remove();
    }
  }

  // Hàm validate một học viên
  function validateStudent() {
    let isValid = true;
    const studentId = document.getElementById('student-id');
    const studentName = document.getElementById('student-name');
    const studentEmail = document.getElementById('student-email');

    if (!studentId || !studentName || !studentEmail) {
      console.error('Không tìm thấy input:', { studentId, studentName, studentEmail });
      showAlert('error', 'Lỗi hệ thống: Không tìm thấy trường nhập liệu');
      return false;
    }

    // Xóa lỗi cũ
    clearError(studentId);
    clearError(studentName);
    clearError(studentEmail);

    // Kiểm tra các trường bắt buộc
    if (!studentId.value.trim()) {
      showError(studentId, 'Vui lòng nhập mã học viên');
      isValid = false;
    }
    if (!studentName.value.trim()) {
      showError(studentName, 'Vui lòng nhập tên học viên');
      isValid = false;
    }
    if (!studentEmail.value.trim() || !/^\S+@\S+\.\S+$/.test(studentEmail.value.trim())) {
      showError(studentEmail, 'Vui lòng nhập email hợp lệ');
      isValid = false;
    } else {
      // Kiểm tra email trùng lặp trong listStudents
      const email = studentEmail.value.trim().toLowerCase();
      const emailExists = listStudents.some((student, index) => 
        student.email.toLowerCase() === email && (!isEditing || index !== editingIndex)
      );
      if (emailExists) {
        showError(studentEmail, 'Email này đã được sử dụng trong khóa học');
        isValid = false;
      }
    }

    // Kiểm tra học viên có tồn tại trong accounts (yêu cầu cả id và email khớp)
    if (studentId.value.trim() && studentEmail.value.trim()) {
      const inputId = studentId.value.trim();
      const inputEmail = studentEmail.value.trim().toLowerCase();
      
      const studentExists = accounts.some(account => {
        const accountId = account.id ? account.id.toString().trim() : '';
        const accountEmail = account.email ? account.email.toLowerCase().trim() : '';
        return accountId === inputId && accountEmail === inputEmail;
      });

      if (!studentExists) {
        showError(studentId, 'Học viên không tồn tại trong danh sách tài khoản');
        showError(studentEmail, 'Học viên không tồn tại trong danh sách tài khoản');
        isValid = false;
      } else {
      // Kiểm tra accountType phải là "Sinh viên"
        if (!studentExists.accountType || studentExists.accountType !== 'Sinh viên') {
          showError(studentId, 'Tài khoản này không phải là học viên (Sinh viên)');
          showError(studentEmail, 'Tài khoản này không phải là học viên (Sinh viên)');
          isValid = false;
        }
      }
    }


    return isValid;
  }

  // Hàm render danh sách học viên
  function renderStudents() {
    if (!tbody) return;
    tbody.innerHTML = '';
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const paginatedStudents = listStudents.slice(start, end);

    paginatedStudents.forEach((student, index) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><input type="checkbox" /></td>
        <td>${student.id || ''}</td>
        <td>${student.name || ''}</td>
        <td>${student.email || ''}</td>
        <td class="actions">
          <img src="../assets/icons/trash-icon.png" alt="Xoá" title="Xoá" data-index="${start + index}" class="delete-btn" />
          <img src="../assets/icons/pen.png" alt="Sửa" title="Sửa" data-index="${start + index}" class="edit-btn" />
        </td>
      `;
      tbody.appendChild(tr);
    });

    if (numberStudent) {
      numberStudent.textContent = listStudents.length;
    }
    updatePagination();
  }

  // Hàm cập nhật phân trang
  function updatePagination() {
    const totalPages = Math.ceil(listStudents.length / itemsPerPage);
    if (pageInfo) {
      pageInfo.textContent = `Trang ${currentPage} trong ${totalPages}`;
    }
    if (prevBtn) {
      prevBtn.disabled = currentPage === 1;
    }
    if (nextBtn) {
      nextBtn.disabled = currentPage === totalPages;
    }
  }

  // Hàm mở modal để thêm học viên
  function addStudent() {
    isEditing = false; // Chế độ thêm
    editingIndex = null;
    if (modal) {
      modal.style.display = 'block';
    }
    const studentId = document.getElementById('student-id');
    const studentName = document.getElementById('student-name');
    const studentEmail = document.getElementById('student-email');
    if (studentId) studentId.value = '';
    if (studentName) studentName.value = '';
    if (studentEmail) studentEmail.value = '';
    clearError(studentId);
    clearError(studentName);
    clearError(studentEmail);
  }

  // Hàm mở modal để sửa học viên
  function editStudent(index) {
    isEditing = true; // Chế độ sửa
    editingIndex = index;
    const student = listStudents[index];
    if (modal) {
      modal.style.display = 'block';
    }
    const studentId = document.getElementById('student-id');
    const studentName = document.getElementById('student-name');
    const studentEmail = document.getElementById('student-email');
    if (studentId) studentId.value = student.id || '';
    if (studentName) studentName.value = student.name || '';
    if (studentEmail) studentEmail.value = student.email || '';
    clearError(studentId);
    clearError(studentName);
    clearError(studentEmail);
  }

  // Hàm lưu học viên (thêm hoặc sửa)
  function saveStudent() {
    if (!validateStudent()) return;

    const studentId = document.getElementById('student-id').value.trim();
    const studentName = document.getElementById('student-name').value.trim();
    const studentEmail = document.getElementById('student-email').value.trim();
    const student = { id: studentId, name: studentName, email: studentEmail };

    if (isEditing) {
      // Cập nhật học viên
      listStudents[editingIndex] = student;
      showAlert('success', 'Cập nhật học viên thành công!');
    } else {
      // Thêm học viên mới
      listStudents.push(student);
      showAlert('success', 'Thêm học viên thành công!');
    }

    // Cập nhật danh sách học viên vào khóa học
    course.students = listStudents;
    const courseIndex = listCourseOffline.findIndex(c => c.id === courseId);
    if (courseIndex !== -1) {
      listCourseOffline[courseIndex] = course;
      localStorage.setItem('listCourseOffline', JSON.stringify(listCourseOffline));
    }

    if (modal) {
      modal.style.display = 'none';
    }
    renderStudents();
  }

  // Hàm xóa học viên
  function deleteStudent(index) {
    if (typeof Swal === 'undefined') {
      console.error('SweetAlert2 không được tải');
      showAlert('error', 'Lỗi hệ thống: Không thể xóa học viên');
      return;
    }
    Swal.fire({
      title: 'Xác nhận xóa',
      text: 'Bạn có chắc muốn xóa học viên này?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Xóa',
      cancelButtonText: 'Hủy'
    }).then((result) => {
      if (result.isConfirmed) {
        listStudents.splice(index, 1);
        // Cập nhật danh sách học viên vào khóa học
        course.students = listStudents;
        const courseIndex = listCourseOffline.findIndex(c => c.id === courseId);
        if (courseIndex !== -1) {
          listCourseOffline[courseIndex] = course;
          localStorage.setItem('listCourseOffline', JSON.stringify(listCourseOffline));
        }
        renderStudents();
        showAlert('success', 'Xóa học viên thành công!');
      }
    });
  }

  // Sự kiện mở modal
  if (addStudentBtn) {
    addStudentBtn.addEventListener('click', addStudent);
  }

  // Xử lý nút "Home"
  if (home) {
    home.addEventListener('click', function() {
      window.location.href = `../pages/e-learning-course.html?courseId=${courseId}`;
    });
  }

  // Sự kiện đóng modal
  if (closeModal) {
    closeModal.addEventListener('click', () => {
      if (modal) modal.style.display = 'none';
    });
  }
  if (btnCancelModal) {
    btnCancelModal.addEventListener('click', () => {
      if (modal) modal.style.display = 'none';
    });
  }

  // Sự kiện lưu học viên
  if (btnSaveModal) {
    btnSaveModal.addEventListener('click', saveStudent);
  }

  // Sự kiện lưu cập nhật
  if (btnSave) {
    btnSave.addEventListener('click', function() {
      // Cập nhật danh sách học viên vào khóa học
      course.students = listStudents;
      const courseIndex = listCourseOffline.findIndex(c => c.id === courseId);
      if (courseIndex !== -1) {
        listCourseOffline[courseIndex] = course;
        localStorage.setItem('listCourseOffline', JSON.stringify(listCourseOffline));
        showAlert('success', 'Lưu thông tin học viên thành công!');
      } else {
        showAlert('error', 'Lưu thông tin học viên thất bại!');
      }
    });
  }

  // Sự kiện hủy
  if (btnCancel) {
    btnCancel.addEventListener('click', function() {
      showAlert('info', 'Đã hủy cập nhật chương trình học!');
      window.location.href = `../pages/e-learning-course.html?courseId=${courseId}`;
    });
  }

  // Sự kiện phân trang
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentPage > 1) {
        currentPage--;
        renderStudents();
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const totalPages = Math.ceil(listStudents.length / itemsPerPage);
      if (currentPage < totalPages) {
        currentPage++;
        renderStudents();
      }
    });
  }

  // Sự kiện xóa và sửa học viên
  if (tbody) {
    tbody.addEventListener('click', (e) => {
      const index = e.target.getAttribute('data-index');
      if (e.target.classList.contains('delete-btn') && index !== null) {
        deleteStudent(parseInt(index));
      } else if (e.target.classList.contains('edit-btn') && index !== null) {
        editStudent(parseInt(index));
      }
    });
  }

  // Load initial data and render
  renderStudents();

  // Cập nhật href của các liên kết sidebar để bao gồm courseId
  const sidebarLinks = document.querySelectorAll('.sidebar a');
  sidebarLinks.forEach(link => {
    const baseHref = link.getAttribute('href');
    if (baseHref) {
      link.setAttribute('href', `${baseHref}?courseId=${courseId}`);
    }
  });
});