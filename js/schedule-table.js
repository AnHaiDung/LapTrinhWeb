document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const courseId = urlParams.get('courseId');

    let listCourseOffline = JSON.parse(localStorage.getItem('listCourseOffline')) || [];
    const course = listCourseOffline.find(course => course.id === courseId);
    if (!courseId || !course) {
        document.querySelector('.content-main').innerHTML = '<h2>Khóa học không tồn tại</h2>';
        console.error('Invalid courseId or course not found:', courseId);
        return;
    }

    const btnAddSchedule = document.getElementById('btn-add-schedule');
    const btnSave = document.getElementById('btn-save');
    const btnCancelHeader = document.getElementById('btn-cancel-header');
    const tbody = document.querySelector('#lich-hoc tbody');
    const modal = document.getElementById('schedule-modal');
    const btnCloseModal = document.getElementById('btn-close-modal');
    const btnCancelModal = document.getElementById('btn-cancel-modal');
    const btnAddModal = document.getElementById('btn-add-modal');
    const modalTitle = document.getElementById('modal-title');
    const typeSelect = document.getElementById('type-select');
    const repeatSelect = document.getElementById('repeat-select');
    const timeInput = document.getElementById('time-input');
    const dateInput = document.getElementById('date-input');
    const home = document.querySelector("#home");

    let listSchedules = course.schedules || [];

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

    function showError(inputElement, message) {
        inputElement.classList.add('error');
        let errorMessage = inputElement.nextElementSibling;
        if (!errorMessage || !errorMessage.classList.contains('error-message')) {
            errorMessage = document.createElement('div');
            errorMessage.className = 'error-message';
            inputElement.parentNode.appendChild(errorMessage);
        }
        errorMessage.textContent = message;
    }

    function clearError(inputElement) {
        inputElement.classList.remove('error');
        const errorMessage = inputElement.nextElementSibling;
        if (errorMessage && errorMessage.classList.contains('error-message')) {
            errorMessage.remove();
        }
    }

    function formatDateToVietnamese(dateStr) {
        const date = new Date(dateStr);
        const days = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
        const dayName = days[date.getDay()];
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${dayName}, ${day}/${month}/${year}`;
    }

    function validateSchedule() {
        let isValid = true;
        clearError(timeInput);
        clearError(dateInput);

        if (!timeInput.value.trim() || !/^\d{2}:\d{2}$/.test(timeInput.value.trim())) {
            showError(timeInput, 'Vui lòng nhập thời gian đúng định dạng HH:MM');
            isValid = false;
        }
        if (!dateInput.value) {
            showError(dateInput, 'Vui lòng chọn ngày');
            isValid = false;
        }
        return isValid;
    }

    function renderSchedules() {
        tbody.innerHTML = '';
        listSchedules.forEach((schedule, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${schedule.date.split(', ')[1]}</td>
                <td>${schedule.time}, ${schedule.date}</td>
                <td>
                    <i class="fas fa-trash-alt delete-btn" data-index="${index}"></i>
                    <i class="fas fa-edit edit-btn" data-index="${index}"></i>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    function openAddModal() {
        modal.style.display = 'flex';
        modalTitle.textContent = 'Thêm lịch học';
        typeSelect.value = 'Lịch học';
        repeatSelect.value = 'Cùng ngày, giờ hằng tuần';
        timeInput.value = '';
        dateInput.value = '';
        clearError(timeInput);
        clearError(dateInput);
        btnAddModal.onclick = saveSchedule;
    }

    function openEditModal(index) {
        const schedule = listSchedules[index];
        modal.style.display = 'flex';
        modalTitle.textContent = 'Sửa lịch học';
        typeSelect.value = schedule.type || 'Lịch học';
        repeatSelect.value = schedule.repeat || 'Cùng ngày, giờ hằng tuần';
        timeInput.value = schedule.time || '';
        const dateParts = schedule.date.split(', ')[1].split('/');
        const formattedDate = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`;
        dateInput.value = formattedDate;
        clearError(timeInput);
        clearError(dateInput);
        btnAddModal.onclick = () => {
            if (!validateSchedule()) return;
            listSchedules[index] = {
                type: typeSelect.value,
                repeat: repeatSelect.value,
                time: timeInput.value.trim(),
                date: formatDateToVietnamese(dateInput.value)
            };
            course.schedules = listSchedules;
            const courseIndex = listCourseOffline.findIndex(c => c.id === courseId);
            listCourseOffline[courseIndex] = course;
            localStorage.setItem('listCourseOffline', JSON.stringify(listCourseOffline));
            modal.style.display = 'none';
            renderSchedules();
            showAlert('success', 'Cập nhật lịch học thành công!');
        };
    }

    function saveSchedule() {
        if (!validateSchedule()) return;
        const newSchedule = {
            type: typeSelect.value,
            repeat: repeatSelect.value,
            time: timeInput.value.trim(),
            date: formatDateToVietnamese(dateInput.value)
        };
        listSchedules.push(newSchedule);
        course.schedules = listSchedules;
        const courseIndex = listCourseOffline.findIndex(c => c.id === courseId);
        listCourseOffline[courseIndex] = course;
        localStorage.setItem('listCourseOffline', JSON.stringify(listCourseOffline));
        modal.style.display = 'none';
        renderSchedules();
        showAlert('success', 'Thêm lịch học thành công!');
    }

    function deleteSchedule(index) {
        Swal.fire({
            title: 'Xác nhận xóa',
            text: 'Bạn có chắc muốn xóa lịch học này?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Xóa',
            cancelButtonText: 'Hủy'
        }).then((result) => {
            if (result.isConfirmed) {
                listSchedules.splice(index, 1);
                course.schedules = listSchedules;
                const courseIndex = listCourseOffline.findIndex(c => c.id === courseId);
                listCourseOffline[courseIndex] = course;
                localStorage.setItem('listCourseOffline', JSON.stringify(listCourseOffline));
                renderSchedules();
                showAlert('success', 'Xóa lịch học thành công!');
            }
        });
    }

    btnAddSchedule.addEventListener('click', openAddModal);
    home.addEventListener('click', function() {
        window.location.href = `../pages/e-learning-course.html?courseId=${courseId}`;
    });
    btnCloseModal.addEventListener('click', () => (modal.style.display = 'none'));
    btnCancelModal.addEventListener('click', () => (modal.style.display = 'none'));
    btnSave.addEventListener('click', function() {
        course.schedules = listSchedules;
        const courseIndex = listCourseOffline.findIndex(c => c.id === courseId);
        listCourseOffline[courseIndex] = course;
        localStorage.setItem('listCourseOffline', JSON.stringify(listCourseOffline));
        showAlert('success', 'Lưu thông tin lịch học thành công!');
    });
    btnCancelHeader.addEventListener('click', function() {
        window.location.href = `../pages/e-learning-course.html?courseId=${courseId}`;
    });

    tbody.addEventListener('click', (e) => {
        const index = e.target.getAttribute('data-index');
        if (e.target.classList.contains('delete-btn') && index !== null) {
            deleteSchedule(parseInt(index));
        } else if (e.target.classList.contains('edit-btn') && index !== null) {
            openEditModal(parseInt(index));
        }
    });

    renderSchedules();

    const sidebarLinks = document.querySelectorAll('.sidebar a');
    sidebarLinks.forEach(link => {
        const baseHref = link.getAttribute('href');
        if (baseHref) {
            link.setAttribute('href', `${baseHref}?courseId=${courseId}`);
        }
    });
});