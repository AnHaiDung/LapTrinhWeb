document.addEventListener('DOMContentLoaded', function() {
    const btnSave = document.querySelector("#btn-save");
    const btnCancel = document.querySelector(".btn-cancel");
    const courseNameInput = document.querySelector("#course-name");
    const startDateInput = document.querySelector("#start-date");
    const endDateInput = document.querySelector("#end-date");
    const hoursInput = document.querySelector("#hours");
    const classSizeInput = document.querySelector("#class-size");
    const targetAudienceSelect = document.querySelector("#target-audience");
    const centerSelect = document.querySelector("#center");
    const jobFieldSelect = document.querySelector("#job-field");
    const descriptionInput = document.querySelector("#description");
    const btnHome = document.querySelector("#home");

    const urlParams = new URLSearchParams(window.location.search);
    const courseId = urlParams.get('courseId');

    let listCourseOffline = JSON.parse(localStorage.getItem("listCourseOffline")) || [];
    const course = listCourseOffline.find(course => course.id === courseId);
    if (!courseId || !course) {
        document.querySelector('.main-content').innerHTML = '<h2>Khóa học không tồn tại</h2>';
        console.error('Invalid courseId or course not found:', courseId);
        return;
    }

    courseNameInput.value = course.name || '';
    startDateInput.value = course.startDate || '';
    endDateInput.value = course.endDate || '';
    hoursInput.value = course.hoursPerSession || '';
    classSizeInput.value = course.classSize || '';
    targetAudienceSelect.value = course.targetAudience || 'Mới bắt đầu';
    centerSelect.value = course.center || 'Rikkei Academy';
    jobFieldSelect.value = course.jobField || 'Công nghệ thông tin';
    descriptionInput.value = course.description || '';

    const sidebarLinks = document.querySelectorAll(".sidebar a, .sidebar .block-link a");
    sidebarLinks.forEach(link => {
        const baseHref = link.getAttribute('href');
        if (baseHref) {
            link.setAttribute('href', `${baseHref}?courseId=${courseId}`);
        }
    });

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
        const errorMessage = document.createElement('div');
        errorMessage.className = 'error-message';
        errorMessage.style.color = '#e74c3c';
        errorMessage.style.fontSize = '12px';
        errorMessage.style.marginTop = '4px';
        errorMessage.textContent = message;
        inputElement.parentNode.appendChild(errorMessage);
    }

    function validateForm() {
        let isValid = true;
        document.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
        document.querySelectorAll('.error-message').forEach(el => el.remove());

        if (!courseNameInput.value.trim()) {
            showError(courseNameInput, 'Vui lòng nhập tên khóa học');
            isValid = false;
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
        if (!hoursInput.value) {
            showError(hoursInput, 'Vui lòng nhập số giờ học');
            isValid = false;
        } else if (isNaN(hoursInput.value) || parseFloat(hoursInput.value) <= 0) {
            showError(hoursInput, 'Số giờ học phải là số dương');
            isValid = false;
        }
        if (!classSizeInput.value) {
            showError(classSizeInput, 'Vui lòng nhập sĩ số');
            isValid = false;
        } else if (isNaN(classSizeInput.value) || parseInt(classSizeInput.value) <= 0) {
            showError(classSizeInput, 'Sĩ số phải là số dương');
            isValid = false;
        }
        if (!targetAudienceSelect.value) {
            showError(targetAudienceSelect, 'Vui lòng chọn đối tượng học');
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

    function resetForm() {
        courseNameInput.value = '';
        startDateInput.value = '';
        endDateInput.value = '';
        hoursInput.value = '';
        classSizeInput.value = '';
        targetAudienceSelect.value = 'Mới bắt đầu';
        centerSelect.value = 'Rikkei Academy';
        jobFieldSelect.value = 'Công nghệ thông tin';
        descriptionInput.value = '';
        document.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
        document.querySelectorAll('.error-message').forEach(el => el.remove());
    }

    btnSave.addEventListener('click', function() {
        if (validateForm()) {
            const updatedCourse = {
                id: course.id,
                name: courseNameInput.value.trim(),
                startDate: startDateInput.value,
                endDate: endDateInput.value,
                sessionCount: course.sessionCount,
                hoursPerSession: parseFloat(hoursInput.value),
                classSize: parseInt(classSizeInput.value),
                targetAudience: targetAudienceSelect.value,
                center: centerSelect.value,
                jobField: jobFieldSelect.value,
                description: descriptionInput.value.trim(),
                banner: course.banner,
                students: course.students || [],
                studyPrograms: course.studyPrograms || [],
                inputRequests: course.inputRequests || [],
                schedules: course.schedules || [],
                exams: course.exams || []
            };

            const courseIndex = listCourseOffline.findIndex(c => c.id === courseId);
            if (courseIndex !== -1) {
                listCourseOffline[courseIndex] = updatedCourse;
                localStorage.setItem("listCourseOffline", JSON.stringify(listCourseOffline));
                showAlert('success', 'Cập nhật thông tin khóa học thành công!');
                window.location.href = `../pages/e-learning-course.html?courseId=${courseId}`;
            } else {
                showAlert('error', 'Không tìm thấy khóa học để cập nhật!');
            }
        } else {
            showAlert('error', 'Vui lòng kiểm tra và điền đầy đủ thông tin!');
        }
    });

    btnCancel.addEventListener('click', function() {
        showAlert('info', 'Đã hủy cập nhật thông tin!');
        window.location.href = `../pages/e-learning-course.html?courseId=${courseId}`;
    });

    btnHome.addEventListener("click", function() {
        window.location.href = `../pages/e-learning-course.html?courseId=${courseId}`;
    });
});