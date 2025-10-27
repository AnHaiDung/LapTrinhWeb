document.addEventListener('DOMContentLoaded', function() {
  // Các phần tử DOM
  const btnAddCourse = document.querySelector('.btn-add-account');
  const backdrop = document.getElementById('backdrop');
  const overlay = document.querySelector('.overlay');
  const btnCloseOverlay = document.querySelector('.icon-close-overlay');
  const btnCancel = document.querySelector('.btn-cancel');
  const btnAdd = document.querySelector('.btn-add');
  const uploadContainer = document.querySelector('.upload-container');
  const bannerUpload = document.getElementById('banner-upload');
  const uploadStatus = document.querySelector('.upload-status');
  const table = document.querySelector("#table");
  const tbody = table.querySelector('tbody') || table;
  const searchInput = document.getElementById('input-search');
  const footerContent = document.querySelector('.footer-content');
  const pageInfo = document.querySelector('.page-info'); 
  const allJobInfo = document.querySelector("#all-job-info");
  const numberCNTT = document.querySelector("#number-cntt");
  const numberMarketing = document.querySelector("#number-marketing");
  const numberDesign = document.querySelector("#number-design");
  const btnLogin = document.querySelector(".log-out");
  const filterButton = document.querySelector('.filter');
  const filterOverlay = document.querySelector('.filter-overlay');
  const btnCloseFilter = document.querySelector('.icon-close-filter');
  const btnCancelFilter = document.querySelector('.btn-cancel-filter');
  const btnApplyFilter = document.querySelector('.btn-apply-filter');
  const filterJobField = document.querySelector('#filter-job-field');
  const filterCenter = document.querySelector('#filter-center');
  const filterTargetAudience = document.querySelector('#filter-target-audience');
  
  // Khởi tạo danh sách từ localStorage
  let listCourseOffline = JSON.parse(localStorage.getItem("listCourseOffline")) || [];
  let accounts = JSON.parse(localStorage.getItem("accounts")) || [];
  let partnerList = JSON.parse(localStorage.getItem("partnerList")) || [];
  
  // Đảm bảo tất cả khóa học có ID duy nhất (4 chữ số)
  listCourseOffline = listCourseOffline.map((course, index) => {
    if (!course.id || !/^\d{4}$/.test(course.id)) {
      let newId;
      do {
        newId = Math.floor(1000 + Math.random() * 9000).toString(); // Tạo ID ngẫu nhiên 4 chữ số
      } while (listCourseOffline.some(c => c.id === newId));
      return { ...course, id: newId };
    }
    return course;
  });
  localStorage.setItem("listCourseOffline", JSON.stringify(listCourseOffline));

  // Các trường form
  const courseNameInput = document.querySelector('.block-input-name input');
  const startDateInput = document.querySelectorAll('.date')[0];
  const endDateInput = document.querySelectorAll('.date')[1];
  const sessionCountInput = document.querySelectorAll('.input-number-class')[0];
  const hoursPerSessionInput = document.querySelectorAll('.input-number-class')[1];
  const classSizeInput = document.querySelector('.size-class');
  const targetAudienceSelect = document.querySelector('#target-audience');
  const centerSelect = document.querySelector('#center');
  const jobFieldSelect = document.querySelector('#job-field');
  const descriptionInput = document.querySelector('.input-describe');

  // Phần hiển thị email
  let nameUser = document.querySelector("#name-user-login");
  let emailUser = document.querySelector("#email-user-login");
  let imgUser = document.querySelector("#img-user-login");
  let users = JSON.parse(localStorage.getItem("user")) || [];
  let userLogin = JSON.parse(localStorage.getItem("userLogin")) || [];

  // Các biến phân trang
  let currentPage = 1;
  const totalPerPage = 3;
  let totalPage = Math.ceil(listCourseOffline.length / totalPerPage);

  // Biến trạng thái để theo dõi chế độ (thêm mới hay chỉnh sửa)
  let isEditing = false;
  let editingCourseId = null;

  // Hàm hiển thị thông báo với SweetAlert2
  function showAlert(type, message) {
    Swal.fire({
      title: type === 'success' ? 'Thành công' : 'Lỗi',
      text: message,
      icon: type,
      confirmButtonText: 'OK',
      timer: 3000,
      timerProgressBar: true,
      position: 'center'
    });
  }

  // Hàm render đối tác và đồng bộ ngành nghề
  function renderPartner() {
    const partnerList = JSON.parse(localStorage.getItem("partnerList")) || [];

    // Xóa các option hiện có và thêm option "Tất cả" mặc định
    centerSelect.innerHTML = '<option value="">Tất cả</option>';
    filterCenter.innerHTML = '<option value="">Tất cả</option>';

    // Thêm từng đối tác vào <select id="center">
    partnerList.forEach(partner => {
      const option = document.createElement('option');
      option.value = partner.namePartner;
      option.textContent = partner.namePartner;
      centerSelect.appendChild(option);
    });

    // Thêm từng đối tác vào <select id="filter-center">
    partnerList.forEach(partner => {
      const option = document.createElement('option');
      option.value = partner.namePartner;
      option.textContent = partner.namePartner;
      filterCenter.appendChild(option);
    });

    // Thêm sự kiện thay đổi để cập nhật ngành nghề
    centerSelect.addEventListener('change', updateJobFields);
    filterCenter.addEventListener('change', updateJobFields);
  }

  // Hàm cập nhật danh sách ngành nghề dựa trên trung tâm
  function updateJobFields() {
  const selectedCenter = centerSelect.value;
  const jobFieldSelect = document.querySelector('#job-field');
  const filterJobField = document.querySelector('#filter-job-field');

  // Lưu trữ giá trị ngành nghề hiện tại (nếu có)
  const currentJobField = jobFieldSelect.value;

  // Xóa các option hiện có
  jobFieldSelect.innerHTML = '<option value="">Chọn ngành nghề</option>';
  filterJobField.innerHTML = '<option value="">Tất cả</option>';

  if (selectedCenter) {
    const partner = JSON.parse(localStorage.getItem("partnerList")).find(p => p.namePartner === selectedCenter);
    if (partner && partner.specialized && partner.specialized.length > 0) {
      partner.specialized.forEach(job => {
        const option = document.createElement('option');
        option.value = job;
        option.textContent = job;
        jobFieldSelect.appendChild(option.cloneNode(true));
        filterJobField.appendChild(option);
      });
    } else {
      jobFieldSelect.innerHTML = '<option value="">Không có ngành nghề</option>';
      filterJobField.innerHTML = '<option value="">Tất cả</option>';
    }
  } else {
    jobFieldSelect.innerHTML = '<option value="">Vui lòng chọn trung tâm</option>';
    filterJobField.innerHTML = '<option value="">Tất cả</option>';
  }

  // Khôi phục giá trị ngành nghề nếu còn hợp lệ
  if (currentJobField && jobFieldSelect.querySelector(`option[value="${currentJobField}"]`)) {
    jobFieldSelect.value = currentJobField;
  }
}

  // Gọi renderPartner khi trang tải
  renderPartner();

  // Phần email 
  nameUser.textContent = userLogin.fullname;
  emailUser.textContent = userLogin.email;
  imgUser.src = userLogin.imgUser || "../assets/images/avatar-login.png";

  let logOff = document.querySelector("#log-out");
  logOff.addEventListener("click", function () {
    window.location.href = "home.html";
  });

  // Hàm render các nút trang
  function renderPages(courses = listCourseOffline) {
    totalPage = Math.ceil(courses.length / totalPerPage);
    const tempPageInfo = pageInfo.cloneNode(true);
    footerContent.innerHTML = '';
    footerContent.appendChild(tempPageInfo);

    const backButton = document.createElement('span');
    backButton.className = 'btn-back';
    backButton.innerHTML = `<ion-icon name="chevron-back-outline"></ion-icon> Trang trước`;
    if (currentPage === 1) {
      backButton.setAttribute('disabled', 'disabled');
      backButton.style.pointerEvents = 'none';
      backButton.style.opacity = '0.5';
    }
    backButton.addEventListener('click', () => {
      if (currentPage > 1) {
        currentPage--;
        renderPages(courses);
        renderCourses(courses);
      }
    });
    footerContent.insertBefore(backButton, tempPageInfo);

    const nextButton = document.createElement('span');
    nextButton.className = 'btn-next';
    nextButton.innerHTML = `Trang sau <ion-icon name="chevron-forward-outline"></ion-icon>`;
    if (currentPage === totalPage) {
      nextButton.setAttribute('disabled', 'disabled');
      nextButton.style.pointerEvents = 'none';
      nextButton.style.opacity = '0.5';
    }
    nextButton.addEventListener('click', () => {
      if (currentPage < totalPage) {
        currentPage++;
        renderPages(courses);
        renderCourses(courses);
      }
    });
    footerContent.appendChild(nextButton);

    if (pageInfo) {
      pageInfo.textContent = `Trang ${currentPage} trong ${totalPage}`;
    }
  }

  // Hàm cập nhật số lượng các ngành
  function updateCourseJobNumber(courses = listCourseOffline) {
    const totalCourses = courses.length;
    const countCNTT = courses.filter(course => course.jobField === "Công nghệ thông tin").length;
    const countMarketing = courses.filter(course => course.jobField === "Kinh doanh").length;
    const countDesign = courses.filter(course => course.jobField === "Thiết kế").length;

    allJobInfo.textContent = totalCourses;
    numberCNTT.textContent = countCNTT;
    numberDesign.textContent = countDesign;
    numberMarketing.textContent = countMarketing;
  }

  // Hàm render danh sách khóa học
  function renderCourses(courses = listCourseOffline) {
    const rows = tbody.querySelectorAll('tr:not(.row-header):not(.footer-table)');
    rows.forEach(row => row.remove());
    
    const startIndex = (currentPage - 1) * totalPerPage;
    const endIndex = Math.min(startIndex + totalPerPage, courses.length);
    const courseSlice = courses.slice(startIndex, endIndex);

    courseSlice.forEach((course, index) => {
      const globalIndex = startIndex + index + 1;
      const row = document.createElement('tr');
      row.className = 'row';
      row.innerHTML = `
        <td><input type="checkbox" /></td>
        <td>TK00${globalIndex}</td>
        <td class="course-name" data-id="${course.id}" style="cursor: pointer; color: black;">${course.name || ''}</td>
        <td>${course.center || ''}</td>
        <td>${course.classSize || ''}</td>
        <td>${course.sessionCount || ''}</td> 
        <td>${course.hoursPerSession || ''}</td>
        <td class="act">
          <img src="../assets/icons/trash.png" alt="" class="btn-delete" data-id="${course.id}" />
          <img src="../assets/icons/pen.png" alt="" class="btn-edit" data-id="${course.id}" />
        </td>
      `;
      
      const targetFooter = tbody.querySelector('.footer-table');
      if (targetFooter) {
        tbody.insertBefore(row, targetFooter);
      } else {
        tbody.appendChild(row);
      }
    });

    document.querySelectorAll('.course-name').forEach(name => {
      name.addEventListener('click', function() {
        const id = this.getAttribute('data-id');
        window.location.href = `../pages/e-learning-course.html?courseId=${id}`;
      });
    });

    document.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', function(event) {
        const id = btn.getAttribute('data-id');
        deleteCourse(id);
      });
    });

    document.querySelectorAll('.btn-edit').forEach(btn => {
      btn.addEventListener('click', function(event) {
        const id = btn.getAttribute('data-id');
        editCourse(id);
      });
    });

    updateCourseJobNumber(courses);
    renderPages(courses);
  }

  // Hàm tìm kiếm khóa học
  function searchCourses(keyword) {
    keyword = keyword.trim().toLowerCase();
    if (!keyword) {
      currentPage = 1;
      renderCourses();
      return;
    }

    const filteredCourses = listCourseOffline.filter(course => 
      (course.name && course.name.toLowerCase().includes(keyword)) ||
      (course.center && course.center.toLowerCase().includes(keyword)) ||
      (course.description && course.description.toLowerCase().includes(keyword))
    );

    currentPage = 1;
    renderCourses(filteredCourses);
  }

  if (searchInput) {
    searchInput.addEventListener('input', function(event) {
      searchCourses(event.target.value);
    });
  }

  // Hàm xóa khóa học
  function deleteCourse(id) {
    Swal.fire({
      title: 'Bạn có chắc chắn?',
      text: "Bạn sẽ không thể hoàn tác hành động này!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Xóa',
      cancelButtonText: 'Hủy',
      position: 'center'
    }).then((result) => {
      if (result.isConfirmed) {
        listCourseOffline = listCourseOffline.filter(course => course.id !== id);
        localStorage.setItem("listCourseOffline", JSON.stringify(listCourseOffline));
        currentPage = Math.min(currentPage, Math.ceil(listCourseOffline.length / totalPerPage)) || 1;
        renderCourses();
        showAlert('success', 'Khóa học đã được xóa thành công!');
      }
    });
  }

  // Hàm sửa khóa học
  function editCourse(id) {
    const course = listCourseOffline.find(course => course.id === id);
    if (!course) {
      showAlert('error', 'Khóa học không tồn tại!');
      return;
    }

    // Làm mới đối tác
    renderPartner();

    // Điền dữ liệu vào form
    courseNameInput.value = course.name || '';
    startDateInput.value = course.startDate || '';
    endDateInput.value = course.endDate || '';
    sessionCountInput.value = course.sessionCount || '';
    hoursPerSessionInput.value = course.hoursPerSession || '';
    classSizeInput.value = course.classSize || '';
    targetAudienceSelect.value = course.targetAudience || 'Mới bắt đầu';
    centerSelect.value = course.center || '';
    jobFieldSelect.value = course.jobField || '';
    descriptionInput.value = course.description || '';
    uploadStatus.textContent = course.banner ? `Banner: ${course.banner}` : '';
    
    // Cập nhật trạng thái chỉnh sửa
    isEditing = true;
    editingCourseId = id;

    // Hiển thị overlay
    backdrop.style.visibility = 'visible';
    backdrop.style.opacity = '1';
    overlay.style.display = 'block';
    filterOverlay.style.display = 'none';
    document.body.style.overflow = 'hidden';
    
    // Cập nhật nút "Tạo khóa học" thành "Cập nhật"
    btnAdd.textContent = 'Cập nhật';
    btnAdd.onclick = function(event) {
      event.preventDefault();
      updateCourse(id);
    };

    // Cập nhật danh sách ngành nghề dựa trên trung tâm được chọn
    updateJobFields();
  }

  // Hàm cập nhật khóa học
  function updateCourse(id) {
    if (validateForm(id)) {
      const updatedCourse = {
        id: id,
        name: courseNameInput.value,
        startDate: startDateInput.value,
        endDate: endDateInput.value,
        sessionCount: sessionCountInput.value,
        hoursPerSession: hoursPerSessionInput.value,
        classSize: classSizeInput.value,
        targetAudience: targetAudienceSelect.value,
        center: centerSelect.value,
        jobField: jobFieldSelect.value,
        description: descriptionInput.value,
        banner: bannerUpload.files[0] ? bannerUpload.files[0].name : (listCourseOffline.find(course => course.id === id).banner || null),
        students: listCourseOffline.find(course => course.id === id).students || []
      };
      
      const index = listCourseOffline.findIndex(course => course.id === id);
      if (index !== -1) {
        listCourseOffline[index] = updatedCourse;
        localStorage.setItem("listCourseOffline", JSON.stringify(listCourseOffline));
        renderCourses();
        resetForm();
        hideOverlay();
        
        showAlert('success', 'Cập nhật khóa học thành công!');
      }
    }
  }

  // Hàm thêm khóa học mới
  function addNewCourse() {
    if (validateForm()) {
      let newId;
      do {
        newId = Math.floor(1000 + Math.random() * 9000).toString(); // Tạo ID 4 chữ số
      } while (listCourseOffline.some(course => course.id === newId));

      const courseData = {
        id: newId,
        name: courseNameInput.value,
        startDate: startDateInput.value,
        endDate: endDateInput.value,
        sessionCount: sessionCountInput.value,
        hoursPerSession: hoursPerSessionInput.value,
        classSize: classSizeInput.value,
        targetAudience: targetAudienceSelect.value,
        center: centerSelect.value,
        jobField: jobFieldSelect.value,
        description: descriptionInput.value,
        banner: bannerUpload.files[0] ? bannerUpload.files[0].name : null,
        students: []
      };
      
      listCourseOffline.unshift(courseData);
      localStorage.setItem("listCourseOffline", JSON.stringify(listCourseOffline));
      currentPage = 1; 
      renderCourses();
      resetForm();
      hideOverlay();
      
      showAlert('success', 'Thêm khóa học thành công!');
    }
  }

  // Hàm hiển thị overlay thêm khóa học
  btnAddCourse.addEventListener('click', function() {
    resetForm();
    isEditing = false;
    editingCourseId = null;
    btnAdd.textContent = 'Tạo khóa học';
    btnAdd.onclick = function(event) {
      event.preventDefault();
      addNewCourse();
    };
    renderPartner(); // Làm mới danh sách đối tác
    backdrop.style.visibility = 'visible';
    backdrop.style.opacity = '1';
    overlay.style.display = 'block';
    filterOverlay.style.display = 'none';
    document.body.style.overflow = 'hidden';
  });

  // Hàm ẩn overlay (thêm hoặc chỉnh sửa)
  function hideOverlay() {
    backdrop.style.visibility = 'hidden';
    backdrop.style.opacity = '0';
    overlay.style.display = 'none';
    filterOverlay.style.display = 'none';
    document.body.style.overflow = 'auto';
    resetForm();
    isEditing = false;
    editingCourseId = null;
    btnAdd.textContent = 'Tạo khóa học';
    btnAdd.onclick = function(event) {
      event.preventDefault();
      addNewCourse();
    };
  }

  // Ẩn overlay khi nhấn nút đóng, hủy hoặc backdrop
  [btnCloseOverlay, btnCancel].forEach(element => {
    element.addEventListener('click', function(event) {
      if (isEditing) {
        Swal.fire({
          title: 'Bạn có chắc chắn?',
          text: "Các thay đổi sẽ không được lưu!",
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#3085d6',
          cancelButtonColor: '#d33',
          confirmButtonText: 'Đồng ý',
          cancelButtonText: 'Hủy',
          position: 'center'
        }).then((result) => {
          if (result.isConfirmed) {
            hideOverlay();
          }
        });
      } else {
        hideOverlay();
      }
    });
  });

  // Xử lý click trên backdrop
  backdrop.addEventListener('click', function(event) {
    if (event.target === backdrop) {
      if (isEditing) {
        Swal.fire({
          title: 'Bạn có chắc chắn?',
          text: "Các thay đổi sẽ không được lưu!",
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#3085d6',
          cancelButtonColor: '#d33',
          confirmButtonText: 'Đồng ý',
          cancelButtonText: 'Hủy',
          position: 'center'
        }).then((result) => {
          if (result.isConfirmed) {
            hideOverlay();
          }
        });
      } else {
        hideOverlay();
      }
    }
  });

  // Ngăn chặn sự kiện click trên overlay lan ra backdrop
  overlay.addEventListener('click', function(event) {
    event.stopPropagation();
  });

  // Xử lý upload banner
  uploadContainer.addEventListener('click', function() {
    bannerUpload.click();
  });

  bannerUpload.addEventListener('change', function(event) {
    const file = event.target.files[0];
    if (file) {
      const validTypes = ['image/svg+xml', 'image/png', 'image/jpeg', 'image/gif'];
      if (!validTypes.includes(file.type)) {
        uploadStatus.textContent = 'Loại file không hợp lệ. Vui lòng chọn SVG, PNG, JPG hoặc GIF.';
        uploadStatus.style.color = '#e74c3c';
        showAlert('error', 'Loại file không hợp lệ!');
        return;
      }

      if (file.size > 2 * 1024 * 1024) {
        uploadStatus.textContent = 'File quá lớn. Kích thước tối đa là 2MB.';
        uploadStatus.style.color = '#e74c3c';
        showAlert('error', 'File quá lớn (tối đa 2MB)!');
        return;
      }

      uploadStatus.textContent = `Đã tải lên ${file.name} thành công`;
      uploadStatus.style.color = '#2ecc71';
      showAlert('success', 'Tải lên file thành công!');
    }
  });

  uploadContainer.addEventListener('dragover', function(event) {
    event.preventDefault();
    uploadContainer.style.borderColor = '#3498db';
    uploadContainer.style.backgroundColor = '#f8f9fa';
  });

  uploadContainer.addEventListener('dragleave', function() {
    uploadContainer.style.borderColor = '#ccc';
    uploadContainer.style.backgroundColor = '#fff';
  });

  uploadContainer.addEventListener('drop', function(event) {
    event.preventDefault();
    uploadContainer.style.borderColor = '#ccc';
    uploadContainer.style.backgroundColor = '#fff';
    
    if (event.dataTransfer.files.length) {
      bannerUpload.files = event.dataTransfer.files;
      const changeEvent = new Event('change');
      bannerUpload.dispatchEvent(changeEvent);
    }
  });

  // Hàm validate form
  function validateForm(editId = null) {
    let isValid = true;
    
    document.querySelectorAll('.block-right-overlay .error').forEach(el => el.classList.remove('error'));
    document.querySelectorAll('.block-right-overlay .error-message').forEach(el => el.remove());
    
    if (!courseNameInput.value.trim()) {
      showError(courseNameInput, 'Vui lòng nhập tên khóa học');
      isValid = false;
    } else if (!editId) {
      const courseName = courseNameInput.value.trim().toLowerCase();
      const isNameExist = listCourseOffline.some(course => course.name && course.name.toLowerCase() === courseName);
      if (isNameExist) {
        showError(courseNameInput, 'Tên khóa học đã tồn tại');
        isValid = false;
      }
    }
    
    if (!startDateInput.value) {
      showError(startDateInput, 'Vui lòng chọn ngày khai giảng');
      isValid = false;
    }
    
    if (!endDateInput.value) {
      showError(endDateInput, 'Vui lòng chọn ngày kết thúc');
      isValid = false;
    } else if (startDateInput.value && new Date(endDateInput.value) < new Date(startDateInput.value)) {
      showError(endDateInput, 'Ngày kết thúc phải sau ngày khai giảng');
      isValid = false;
    }
    
    if (!sessionCountInput.value) {
      showError(sessionCountInput, 'Vui lòng nhập số buổi học');
      isValid = false;
    } else if (isNaN(sessionCountInput.value) || parseInt(sessionCountInput.value) <= 0) {
      showError(sessionCountInput, 'Phải là số dương');
      isValid = false;
    }
    
    if (!hoursPerSessionInput.value) {
      showError(hoursPerSessionInput, 'Vui lòng nhập số giờ/buổi');
      isValid = false;
    } else if (isNaN(hoursPerSessionInput.value) || parseFloat(hoursPerSessionInput.value) <= 0) {
      showError(hoursPerSessionInput, 'Phải là số dương');
      isValid = false;
    }
    
    if (!classSizeInput.value) {
      showError(classSizeInput, 'Vui lòng nhập sĩ số');
      isValid = false;
    } else if (isNaN(classSizeInput.value) || parseInt(classSizeInput.value) <= 0) {
      showError(classSizeInput, 'Phải là số dương');
      isValid = false;
    }
    
    if (!centerSelect.value) {
      showError(centerSelect, 'Vui lòng chọn trung tâm');
      isValid = false;
    }
    
    if (!jobFieldSelect.value) {
      showError(jobFieldSelect, 'Vui lòng chọn ngành nghề');
      isValid = false;
    }
    
    if (!descriptionInput.value.trim()) {
      showError(descriptionInput, 'Vui lòng nhập mô tả khóa học');
      isValid = false;
    }
    
    return isValid;
  }
  
  function showError(inputElement, message) {
    inputElement.classList.add('error');
    const errorMessage = document.createElement('div');
    errorMessage.className = 'error-message';
    errorMessage.style.color = '#e74c3c';
    errorMessage.style.fontSize = '12px';
    errorMessage.style.marginTop = '4px';
    errorMessage.textContent = message;
    inputElement.parentNode.appendChild(errorMessage);
  }
  
  function resetForm() {
    bannerUpload.value = '';
    uploadStatus.textContent = '';
    courseNameInput.value = '';
    startDateInput.value = '';
    endDateInput.value = '';
    sessionCountInput.value = '';
    hoursPerSessionInput.value = '';
    classSizeInput.value = '';
    targetAudienceSelect.value = 'Mới bắt đầu';
    centerSelect.value = '';
    jobFieldSelect.value = '';
    descriptionInput.value = '';
    
    document.querySelectorAll('.block-right-overlay .error').forEach(el => el.classList.remove('error'));
    document.querySelectorAll('.block-right-overlay .error-message').forEach(el => el.remove());
  }

  // Hàm hiển thị overlay bộ lọc
  function showFilterOverlay() {
    renderPartner();
    backdrop.style.visibility = 'visible';
    backdrop.style.opacity = '1';
    filterOverlay.style.display = 'block';
    overlay.style.display = 'none';
    document.body.style.overflow = 'hidden';
  }

  // Hàm ẩn overlay bộ lọc
  function hideFilterOverlay() {
    backdrop.style.visibility = 'hidden';
    backdrop.style.opacity = '0';
    filterOverlay.style.display = 'none';
    overlay.style.display = 'none';
    document.body.style.overflow = 'auto';
  }

  // Hàm áp dụng bộ lọc
  function applyFilter() {
    const jobField = filterJobField.value;
    const center = filterCenter.value;
    const targetAudience = filterTargetAudience.value;

    let filteredCourses = listCourseOffline;

    if (jobField) {
      filteredCourses = filteredCourses.filter(course => course.jobField === jobField);
    }
    if (center) {
      filteredCourses = filteredCourses.filter(course => course.center === center);
    }
    if (targetAudience) {
      filteredCourses = filteredCourses.filter(course => course.targetAudience === targetAudience);
    }

    currentPage = 1;
    renderCourses(filteredCourses);
    hideFilterOverlay();
    showAlert('success', 'Đã áp dụng bộ lọc!');
  }

  // Hàm reset bộ lọc
  function resetFilter() {
    filterJobField.value = '';
    filterCenter.value = '';
    filterTargetAudience.value = '';
    currentPage = 1;
    renderCourses();
    hideFilterOverlay();
    showAlert('success', 'Đã đặt lại bộ lọc!');
  }

  // Sự kiện cho nút Bộ lọc
  filterButton.addEventListener('click', showFilterOverlay);

  // Sự kiện cho nút Đóng và Hủy bộ lọc
  [btnCloseFilter, btnCancelFilter].forEach(element => {
    element.addEventListener('click', function(event) {
      hideFilterOverlay();
    });
  });

  // Xử lý click trên backdrop cho bộ lọc
  backdrop.addEventListener('click', function(event) {
    if (event.target === backdrop) {
      hideFilterOverlay();
    }
  });

  // Ngăn chặn sự kiện click trên overlay bộ lọc lan ra backdrop
  filterOverlay.addEventListener('click', function(event) {
    event.stopPropagation();
  });

  // Sự kiện cho nút Áp dụng bộ lọc
  btnApplyFilter.addEventListener('click', applyFilter);

  // Hàm xuất file Excel
  function exportToExcel() {
    if (typeof XLSX === 'undefined' || typeof saveAs === 'undefined') {
      showAlert('error', 'Không thể tải thư viện xuất Excel. Vui lòng kiểm tra kết nối hoặc thử lại sau.');
      return;
    }
    let listCourseOffline = JSON.parse(localStorage.getItem("listCourseOffline")) || [];
    if (!Array.isArray(listCourseOffline)) {
      showAlert('error', 'Dữ liệu khóa học không hợp lệ!');
      return;
    }
    if (listCourseOffline.length === 0) {
      showAlert('error', 'Không có dữ liệu khóa học để xuất!');
      return;
    }
    const data = listCourseOffline.map(course => {
      if (typeof course !== 'object' || course === null) {
        return {};
      }
      return {
        'Mã khóa học': course.id || '',
        'Tên khóa học': course.name || '',
        'Trung tâm': course.center || '',
        'Sĩ số': course.classSize || '',
        'Số buổi': course.sessionCount || '',
        'Giờ/buổi': course.hoursPerSession || '',
        'Ngày khai giảng': course.startDate || '',
        'Ngày kết thúc': course.endDate || '',
        'Đối tượng học': course.targetAudience || '',
        'Ngành nghề': course.jobField || '',
        'Mô tả': course.description || ''
      };
    });
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Danh sách khóa học');
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, 'danh_sach_khoa_hoc_offline.xlsx');
    showAlert('success', 'Đã tải xuống danh sách khóa học!');
  }

  // Sự kiện cho nút "Tải danh sách"
  const excelButton = document.querySelector('.excel');
  if (excelButton) {
    excelButton.addEventListener('click', function(event) {
      event.preventDefault();
      exportToExcel();
    });
  } 

  // Khởi tạo danh sách khóa học
  renderCourses();

  // Sự kiện đăng xuất
  btnLogin.addEventListener('click', function() {
    window.location.href = "home.html";
  });
});