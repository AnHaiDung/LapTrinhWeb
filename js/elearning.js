document.addEventListener('DOMContentLoaded', function() {
  // Các phần tử DOM
  const btnAddCourse = document.querySelector('.btn-add-account');
  const modal = document.querySelector('.model-add-course');
  const overlay = document.querySelector('.overlay-model-course');
  const btnCloseModal = document.querySelector('.exit-model');
  const btnCancel = document.querySelector('.cancel-btn');
  const btnSubmit = document.querySelector('.submit-btn');
  const courseNameInput = document.querySelector('.input-course-name');
  const studyObjectSelect = document.querySelector('.study-object');
  const hoursLearningInput = document.querySelector('.hours-learning');
  const majorSelect = document.querySelector('.major');
  const organizationSelect = document.querySelector('.organization');
  const descriptionInput = document.querySelector('.discription');
  const courseCostInput = document.querySelector('.course-cost');
  const addSkillBtn = document.querySelector('.add-skill');
  const skillList = document.querySelector('.list-skill-input');
  const fileInput = document.querySelector('.import-clone');
  const errorModel = document.querySelector('.error-model');
  const clickUpload = document.querySelector('.click-upload');
  const table = document.querySelector('#table');
  const tbody = table.querySelector('tbody');
  const btnBack = document.querySelector('.btn-back');
  const btnNext = document.querySelector('.btn-next');
  const pageInfo = document.querySelector('.page-info');
  const modalTitle = document.querySelector('.around-header h2');
  const searchInput = document.querySelector('#input-search');
  const filterBtn = document.querySelector('.filter');
  const modalFilter = document.querySelector('.modal-filter');
  const overlayFilter = document.querySelector('.overlay-filter');
  const closeFilter = document.querySelector('.close-filter');
  const filterMajor = document.querySelector('.filter-major');
  const filterOrganization = document.querySelector('.filter-organization');
  const applyFilterBtn = document.querySelector('.apply-filter');
  const clearFilterBtn = document.querySelector('.clear-filter');
  const allJobInfo = document.querySelector('#all-job-info');
  const numberCntt = document.querySelector('#number-cntt');
  const numberMarketing = document.querySelector('#number-marketing');
  const numberDesign = document.querySelector('#number-design');
  const excelButton = document.querySelector('.excel');
  const btnLogin = document.querySelector("#log-out");

  // Phân trang
  let currentPage = 1;
  const rowsPerPage = 5;
  let editingCourseId = null;
  let searchQuery = '';
  let filterMajorValue = '';
  let filterOrganizationValue = '';

  // Phần hiển thị tài khoản 
  let userLogin = JSON.parse(localStorage.getItem("userLogin")) || [];

  let nameUser = document.querySelector("#name-user-login");
  let emailUser = document.querySelector("#email-user-login");
  let imgUser = document.querySelector("#img-user-login");
  nameUser.textContent = userLogin.fullname;
  emailUser.textContent = userLogin.email;
  imgUser.src = userLogin.imgUser || "../assets/images/avatar-login.png";

  // Hàm render đối tác từ partnerList và đồng bộ ngành nghề
  function renderPartner() {
    const partnerList = JSON.parse(localStorage.getItem("partnerList")) || [];

    // Xóa các option hiện có và thêm option mặc định
    organizationSelect.innerHTML = '<option value="" selected>Trung tâm đào tạo</option>';
    filterOrganization.innerHTML = '<option value="">Tất cả</option>';

    // Thêm từng đối tác vào <select class="organization">
    partnerList.forEach(partner => {
      const option = document.createElement('option');
      option.value = partner.namePartner;
      option.textContent = partner.namePartner;
      organizationSelect.appendChild(option);
    });

    // Thêm từng đối tác vào <select class="filter-organization">
    partnerList.forEach(partner => {
      const option = document.createElement('option');
      option.value = partner.namePartner;
      option.textContent = partner.namePartner;
      filterOrganization.appendChild(option);
    });

    // Thêm sự kiện thay đổi để cập nhật ngành nghề
    organizationSelect.addEventListener('change', updateJobFields);
    filterOrganization.addEventListener('change', updateJobFields);

  }

  // Hàm cập nhật danh sách ngành nghề dựa trên trung tâm
  function updateJobFields() {
    const selectedOrganization = organizationSelect.value;
    const partnerList = JSON.parse(localStorage.getItem("partnerList")) || [];

    // Lưu trữ giá trị ngành nghề hiện tại (nếu có)
    const currentMajor = majorSelect.value;

    // Xóa các option hiện có
    majorSelect.innerHTML = '';
    filterMajor.innerHTML = '<option value="">Tất cả</option>';

    if (!selectedOrganization) {
      const defaultOption = document.createElement('option');
      defaultOption.value = '';
      defaultOption.textContent = 'Vui lòng chọn trung tâm';
      majorSelect.appendChild(defaultOption);
    } else {
      const partner = partnerList.find(p => p.namePartner === selectedOrganization);
      if (partner && partner.specialized && Array.isArray(partner.specialized) && partner.specialized.length > 0) {
        const defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.textContent = 'Chọn ngành đào tạo';
        majorSelect.appendChild(defaultOption);

        partner.specialized.forEach(job => {
          const option = document.createElement('option');
          option.value = job;
          option.textContent = job;
          majorSelect.appendChild(option.cloneNode(true));
          filterMajor.appendChild(option.cloneNode(true));
        });
      } else {
        const defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.textContent = 'Không có ngành nghề';
        majorSelect.appendChild(defaultOption);
      }
    }

    // Khôi phục giá trị ngành nghề nếu còn hợp lệ
    if (currentMajor && majorSelect.querySelector(`option[value="${currentMajor}"]`)) {
      majorSelect.value = currentMajor;
    }
  }

  // Gọi renderPartner khi trang tải
  renderPartner();

  // Hàm hiển thị modal thêm khóa học
  function showAddCourseModal() {
    if (!modal || !overlay) return;
    editingCourseId = null;
    modalTitle.textContent = 'Thêm khóa học';
    btnSubmit.textContent = 'Tạo khóa học';
    resetForm();
    renderPartner(); // Làm mới danh sách đối tác
    updateJobFields(); // Cập nhật danh sách ngành nghề khi mở modal
    modal.style.display = 'block';
    overlay.style.display = 'block';
    document.body.style.overflow = 'hidden';
  }

  // Hàm hiển thị modal chỉnh sửa khóa học
  function showEditCourseModal(course) {
    if (!modal || !overlay) return;
    editingCourseId = course.id;
    modalTitle.textContent = 'Chỉnh sửa khóa học';
    btnSubmit.textContent = 'Cập nhật';

    renderPartner(); // Làm mới danh sách đối tác

    courseNameInput.value = course.courseName;
    studyObjectSelect.value = course.studyObject;
    hoursLearningInput.value = course.hoursLearning;
    majorSelect.value = course.major;
    organizationSelect.value = course.organization;
    descriptionInput.value = course.description;
    courseCostInput.value = course.courseCost;

    skillList.innerHTML = '';
    course.skills.forEach(skill => {
      const skillDiv = document.createElement('div');
      skillDiv.classList.add('skill-item');
      skillDiv.innerHTML = `
        <input type="text" class="skill-input" value="${skill}" placeholder="Nhập kỹ năng" />
        <span class="remove-skill">✖</span>
      `;
      skillList.appendChild(skillDiv);

      const removeSkillBtn = skillDiv.querySelector('.remove-skill');
      if (removeSkillBtn) {
        removeSkillBtn.addEventListener('click', () => {
          skillDiv.remove();
        });
      }
    });

    modal.style.display = 'block';
    overlay.style.display = 'block';
    document.body.style.overflow = 'hidden';

    // Cập nhật danh sách ngành nghề dựa trên trung tâm được chọn
    updateJobFields();
  }

  // Hàm ẩn modal
  function hideModal() {
    if (!modal || !overlay) return;
    modal.style.display = 'none';
    overlay.style.display = 'none';
    document.body.style.overflow = 'auto';
    resetForm();
  }

  // Hàm reset form
  function resetForm() {
    if (!courseNameInput || !studyObjectSelect || !hoursLearningInput || !majorSelect || !organizationSelect || !descriptionInput || !courseCostInput || !skillList || !fileInput || !errorModel) return;
    courseNameInput.value = '';
    studyObjectSelect.value = '0';
    hoursLearningInput.value = '';
    majorSelect.value = '';
    organizationSelect.value = '';
    descriptionInput.value = '';
    courseCostInput.value = '';
    skillList.innerHTML = '';
    fileInput.value = '';
    errorModel.innerHTML = '';
    editingCourseId = null;
  }

  // Hàm hiển thị thông báo lỗi
  function showError(message) {
    if (!errorModel) return;
    errorModel.style.display = 'block';
    errorModel.innerHTML = `<p style="color: red;">${message}</p>`;
    setTimeout(() => {
      errorModel.style.display = 'none';
    }, 3000);
  }

  // Hàm thêm kỹ năng
  function addSkill() {
    if (!skillList) return;
    const skillDiv = document.createElement('div');
    skillDiv.classList.add('skill-item');
    skillDiv.innerHTML = `
      <input type="text" class="skill-input" placeholder="Nhập kỹ năng" />
      <span class="remove-skill">✖</span>
    `;
    skillList.appendChild(skillDiv);

    const removeSkillBtn = skillDiv.querySelector('.remove-skill');
    if (removeSkillBtn) {
      removeSkillBtn.addEventListener('click', () => {
        skillDiv.remove();
      });
    }
  }

  // Hàm xử lý upload file
  async function handleFileUpload() {
    if (!fileInput) return null;
    if (fileInput.files.length > 0) {
      const file = fileInput.files[0];
      const validTypes = ['image/svg+xml', 'image/png', 'image/jpeg', 'image/gif'];
      if (!validTypes.includes(file.type)) {
        showError('Vui lòng chọn file SVG, PNG, JPG hoặc GIF.');
        fileInput.value = '';
        return null;
      }
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });
    }
    return null;
  }

  // Hàm kích hoạt input file khi nhấn "Click to upload"
  if (clickUpload) {
    clickUpload.addEventListener('click', () => {
      if (fileInput) {
        fileInput.click();
      }
    });
  }

  // Hàm xác thực và thu thập dữ liệu
  async function validateAndCollectData() {
    if (!courseNameInput || !studyObjectSelect || !hoursLearningInput || !majorSelect || !organizationSelect || !descriptionInput || !courseCostInput || !skillList) return null;

    const courseName = courseNameInput.value.trim();
    const studyObject = studyObjectSelect.value;
    const hoursLearning = hoursLearningInput.value.trim();
    const major = majorSelect.value;
    const organization = organizationSelect.value;
    const description = descriptionInput.value.trim();
    const courseCost = courseCostInput.value.trim();
    const skills = Array.from(skillList.querySelectorAll('.skill-input'))
      .map(input => input.value.trim())
      .filter(skill => skill !== '');

    if (!courseName) {
      showError('Vui lòng nhập tên khóa học.');
      courseNameInput.classList.add('error-input');
      setTimeout(() => courseNameInput.classList.remove('error-input'), 3000);
      return null;
    }
    if (studyObject === '0') {
      showError('Vui lòng chọn đối tượng học.');
      studyObjectSelect.classList.add('error-input');
      setTimeout(() => studyObjectSelect.classList.remove('error-input'), 3000);
      return null;
    }
    if (!hoursLearning || isNaN(hoursLearning) || hoursLearning <= 0) {
      showError('Vui lòng nhập số giờ học hợp lệ.');
      hoursLearningInput.classList.add('error-input');
      setTimeout(() => hoursLearningInput.classList.remove('error-input'), 3000);
      return null;
    }
    if (!major) {
      showError('Vui lòng chọn ngành đào tạo.');
      majorSelect.classList.add('error-input');
      setTimeout(() => majorSelect.classList.remove('error-input'), 3000);
      return null;
    }
    if (!organization) {
      showError('Vui lòng chọn trung tâm đào tạo.');
      organizationSelect.classList.add('error-input');
      setTimeout(() => organizationSelect.classList.remove('error-input'), 3000);
      return null;
    }
    if (!description) {
      showError('Vui lòng nhập mô tả khóa học.');
      descriptionInput.classList.add('error-input');
      setTimeout(() => descriptionInput.classList.remove('error-input'), 3000);
      return null;
    }
    if (!courseCost || isNaN(courseCost) || courseCost <= 0) {
      showError('Vui lòng nhập mức giá hợp lệ.');
      courseCostInput.classList.add('error-input');
      setTimeout(() => courseCostInput.classList.remove('error-input'), 3000);
      return null;
    }
    if (skills.length === 0) {
      showError('Vui lòng thêm ít nhất một kỹ năng.');
      skillList.classList.add('error-input');
      setTimeout(() => skillList.classList.remove('error-input'), 3000);
      return null;
    }

    let listCourseOnline = JSON.parse(localStorage.getItem('listCourseOnline')) || [];
    let newId = '';
    if (editingCourseId) {
      newId = editingCourseId; // Giữ nguyên ID khi chỉnh sửa
    } else {
      const maxIndex = listCourseOnline.length > 0 ? Math.max(...listCourseOnline.map(c => parseInt(c.id.replace('TK', '')))) : 0;
      newId = `${String(maxIndex + 1).padStart(5, '0')}`;
    }

    return {
      id: newId,
      courseName,
      studyObject,
      hoursLearning,
      major,
      organization,
      description,
      skills,
      courseCost,
      banner: await handleFileUpload()
    };
  }

  // Hàm lưu khóa học vào localStorage
  function saveCourse(courseData) {
    let listCourseOnline = JSON.parse(localStorage.getItem('listCourseOnline')) || [];
    if (editingCourseId) {
      listCourseOnline = listCourseOnline.map(course =>
        course.id === editingCourseId ? courseData : course
      );
    } else {
      listCourseOnline.push(courseData);
    }
    localStorage.setItem('listCourseOnline', JSON.stringify(listCourseOnline));
  }

  // Hàm lọc và tìm kiếm khóa học
  function filterAndSearchCourses(courses) {
    return courses.filter(course => {
      const matchesSearch = course.courseName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesMajor = !filterMajorValue || course.major === filterMajorValue;
      const matchesOrganization = !filterOrganizationValue || course.organization === filterOrganizationValue;
      return matchesSearch && matchesMajor && matchesOrganization;
    });
  }

  // Hàm cập nhật số liệu thống kê
  function updateStatistics(courses) {
    if (allJobInfo) {
      allJobInfo.textContent = courses.length;
    }
    if (numberCntt) {
      numberCntt.textContent = courses.filter(course => course.major === 'Công nghệ thông tin').length;
    }
    if (numberMarketing) {
      const marketingCount = courses.filter(course =>
        course.major === 'Quản trị kinh doanh' || course.major === 'Marketing'
      ).length;
      numberMarketing.textContent = marketingCount;
    }
    if (numberDesign) {
      numberDesign.textContent = courses.filter(course => course.major === 'Thiết kế').length;
    }
  }

  // Hàm hiển thị danh sách khóa học trong bảng
  function displayCourses(page = 1) {
    if (!table || !tbody) return;

    let listCourseOnline = JSON.parse(localStorage.getItem('listCourseOnline')) || [];
    listCourseOnline = filterAndSearchCourses(listCourseOnline);

    updateStatistics(listCourseOnline);

    const start = (page - 1) * rowsPerPage;
    const end = Math.min(start + rowsPerPage, listCourseOnline.length);
    const paginatedCourses = listCourseOnline.slice(start, end);

    const oldRows = tbody.querySelectorAll('tr:not(.row-header):not(.footer-table)');
    oldRows.forEach(row => row.remove());

    const targetFooter = tbody.querySelector('.footer-table');
    paginatedCourses.forEach((course, index) => {
      const globalIndex = start + index + 1;
      const row = document.createElement('tr');
      row.innerHTML = `
        <td><input type="checkbox" /></td>
        <td>${String(globalIndex).padStart(5, '0')}</td>
        <td><a href="../pages/course_details.html?id=${course.id}" class="course-link">${course.courseName}</a></td>
        <td>${course.organization}</td>
        <td>${Math.ceil(course.hoursLearning / 2)}</td>
        <td>${course.hoursLearning} giờ</td>
        <td>
            <img src="../assets/icons/trash.png" alt="Delete" class="btn-delete" data-id="${course.id}" />
            <img src="../assets/icons/pen.png" alt="Edit" class="btn-edit" data-id="${course.id}" />
        </td>
      `;
      if (targetFooter && targetFooter.parentNode === tbody) {
        tbody.insertBefore(row, targetFooter);
      } else {
        tbody.appendChild(row);
      }
    });

    const totalPages = Math.ceil(listCourseOnline.length / rowsPerPage) || 1;
    if (pageInfo) {
      pageInfo.textContent = `Trang ${page} / ${totalPages}`;
    }
    if (btnBack && btnNext) {
      btnBack.disabled = page === 1;
      btnNext.disabled = page === totalPages || totalPages === 0;
    }
  }

  // Hàm xóa khóa học
  function deleteCourse(id) {
    Swal.fire({
      title: 'Xác nhận',
      text: 'Bạn có chắc muốn xóa khóa học này?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Xóa',
      cancelButtonText: 'Hủy'
    }).then(result => {
      if (result.isConfirmed) {
        let listCourseOnline = JSON.parse(localStorage.getItem('listCourseOnline')) || [];
        listCourseOnline = listCourseOnline.filter(course => course.id !== id);
        localStorage.setItem('listCourseOnline', JSON.stringify(listCourseOnline));
        currentPage = Math.min(currentPage, Math.ceil(listCourseOnline.length / rowsPerPage)) || 1;
        displayCourses(currentPage);
        Swal.fire('Đã xóa!', 'Khóa học đã được xóa.', 'success');
      }
    });
  }

  // Hàm chỉnh sửa khóa học
  function editCourse(id) {
    const listCourseOnline = JSON.parse(localStorage.getItem('listCourseOnline')) || [];
    const course = listCourseOnline.find(course => course.id === id);
    if (course) {
      showEditCourseModal(course);
    }
  }

  // Hàm hiển thị modal bộ lọc
  function showFilterModal() {
    if (!modalFilter || !overlayFilter) return;
    renderPartner(); // Làm mới danh sách đối tác
    updateJobFields(); // Cập nhật danh sách ngành nghề khi mở modal bộ lọc
    modalFilter.style.display = 'block';
    overlayFilter.style.display = 'block';
    document.body.style.overflow = 'hidden';
  }

  // Hàm ẩn modal bộ lọc
  function hideFilterModal() {
    if (!modalFilter || !overlayFilter) return;
    modalFilter.style.display = 'none';
    overlayFilter.style.display = 'none';
    document.body.style.overflow = 'auto';
  }

  // Sự kiện mở modal khi nhấn nút "+ Thêm khóa học"
  if (btnAddCourse) {
    btnAddCourse.addEventListener('click', showAddCourseModal);
  }

  // Sự kiện đóng modal khi nhấn nút "X" hoặc "Hủy"
  [btnCloseModal, btnCancel].forEach(element => {
    if (element) {
      element.addEventListener('click', hideModal);
    }
  });

  // Sự kiện đóng modal khi nhấn vào overlay
  if (overlay) {
    overlay.addEventListener('click', function(event) {
      if (event.target === overlay) {
        hideModal();
      }
    });
  }

  // Ngăn chặn sự kiện click trên modal lan ra overlay
  if (modal) {
    modal.addEventListener('click', function(event) {
      event.stopPropagation();
    });
  }

  // Sự kiện thêm kỹ năng
  if (addSkillBtn) {
    addSkillBtn.addEventListener('click', addSkill);
  }

  // Sự kiện tạo hoặc cập nhật khóa học
  if (btnSubmit) {
    btnSubmit.addEventListener('click', async function() {
      const courseData = await validateAndCollectData();
      if (courseData) {
        saveCourse(courseData);
        Swal.fire({
          title: 'Thành công!',
          text: editingCourseId ? 'Khóa học đã được cập nhật thành công.' : 'Khóa học đã được tạo thành công.',
          icon: 'success',
          confirmButtonText: 'OK'
        }).then(() => {
          hideModal();
          displayCourses(currentPage);
        });
      }
    });
  }

  // Sự kiện phân trang
  if (btnBack && btnNext) {
    btnBack.addEventListener('click', () => {
      if (currentPage > 1) {
        currentPage--;
        displayCourses(currentPage);
      }
    });

    btnNext.addEventListener('click', () => {
      const listCourseOnline = filterAndSearchCourses(JSON.parse(localStorage.getItem('listCourseOnline')) || []);
      const totalPages = Math.ceil(listCourseOnline.length / rowsPerPage);
      if (currentPage < totalPages) {
        currentPage++;
        displayCourses(currentPage);
      }
    });
  }

  // Sự kiện xóa và chỉnh sửa khóa học
  if (table) {
    table.addEventListener('click', (e) => {
      const deleteBtn = e.target.closest('.btn-delete');
      const editBtn = e.target.closest('.btn-edit');
      if (deleteBtn) {
        const id = deleteBtn.getAttribute('data-id');
        deleteCourse(id);
      }
      if (editBtn) {
        const id = editBtn.getAttribute('data-id');
        editCourse(id);
      }
    });
  }

  // Sự kiện mở modal bộ lọc
  if (filterBtn) {
    filterBtn.addEventListener('click', showFilterModal);
  }

  // Sự kiện đóng modal bộ lọc
  [closeFilter, overlayFilter].forEach(element => {
    if (element) {
      element.addEventListener('click', (event) => {
        if (event.target === overlayFilter || event.target === closeFilter) {
          hideFilterModal();
        }
      });
    }
  });

  // Sự kiện áp dụng bộ lọc
  if (applyFilterBtn) {
    applyFilterBtn.addEventListener('click', () => {
      filterMajorValue = filterMajor.value;
      filterOrganizationValue = filterOrganization.value;
      currentPage = 1;
      displayCourses(currentPage);
      hideFilterModal();
    });
  }

  // Sự kiện xóa bộ lọc
  if (clearFilterBtn) {
    clearFilterBtn.addEventListener('click', () => {
      filterMajor.value = '';
      filterOrganization.value = '';
      filterMajorValue = '';
      filterOrganizationValue = '';
      currentPage = 1;
      displayCourses(currentPage);
      hideFilterModal();
    });
  }

  // Sự kiện tìm kiếm
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value.trim();
      currentPage = 1;
      displayCourses(currentPage);
    });
  }

  // Hàm xuất file Excel
  function exportToExcel() {
    if (typeof XLSX === 'undefined' || typeof saveAs === 'undefined') {
      Swal.fire({
        title: 'Lỗi!',
        text: 'Không thể tải thư viện xuất Excel. Vui lòng kiểm tra kết nối hoặc thử lại sau.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      return;
    }
    let listCourseOnline = JSON.parse(localStorage.getItem('listCourseOnline')) || [];
    if (!Array.isArray(listCourseOnline)) {
      Swal.fire({
        title: 'Lỗi!',
        text: 'Dữ liệu khóa học không hợp lệ!',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      return;
    }
    if (listCourseOnline.length === 0) {
      Swal.fire({
        title: 'Lỗi!',
        text: 'Không có dữ liệu khóa học để xuất!',
        icon: 'error',
        confirmButtonText: 'OK'
      });
      return;
    }
    const data = listCourseOnline.map(course => ({
      'Mã khóa học': course.id || '',
      'Tên khóa học': course.courseName || '',
      'Trung tâm': course.organization || '',
      'Đối tượng học': course.studyObject || '',
      'Số bài học': Math.ceil(course.hoursLearning / 2) || '',
      'Tổng thời lượng': `${course.hoursLearning} giờ` || '',
      'Ngành nghề': course.major || '',
      'Mô tả': course.description || '',
      'Mức giá': `${course.courseCost} VNĐ` || '',
      'Kỹ năng': course.skills ? course.skills.join(', ') : ''
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Danh sách khóa học e-learning');
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, 'danh_sach_khoa_hoc_elearning.xlsx');
    Swal.fire({
      title: 'Thành công!',
      text: 'Đã tải xuống danh sách khóa học!',
      icon: 'success',
      confirmButtonText: 'OK'
    });
  }

  // Sự kiện cho nút "Tải danh sách"
  if (excelButton) {
    excelButton.addEventListener('click', function(event) {
      event.preventDefault();
      exportToExcel();
    });
  } else {
    console.error('Excel button not found in DOM');
  }

  // Hiển thị danh sách khóa học khi tải trang
  displayCourses(currentPage);

  btnLogin.addEventListener('click', function() {
    window.location.href = "login.html";
  });
});