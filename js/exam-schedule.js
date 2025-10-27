document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const courseId = urlParams.get('courseId');

    let listCourseOffline = JSON.parse(localStorage.getItem('listCourseOffline')) || [];
    const course = listCourseOffline.find(course => course.id === courseId);
    if (!courseId || !course) {
        document.querySelector('.main-content').innerHTML = '<h2>Khóa học không tồn tại</h2>';
        console.error('Invalid courseId or course not found:', courseId);
        return;
    }

    const btnAdd = document.querySelector('.btn-add');
    const btnSave = document.querySelector('.btn-save');
    const btnCancel = document.querySelector('.btn-cancel');
    const body = document.querySelector('.body');
    const numberProgramme = document.querySelector('.number-programme');
    const numberExams = document.querySelector('.number-exams');
    const home = document.querySelector("#home");

    let listExams = course.exams || [];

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

    function validateExam(block) {
        let isValid = true;
        const examName = block.querySelector('.input-info input');
        const examDate = block.querySelector('.date-exam input');
        const examDescription = block.querySelector('.describe textarea');

        clearError(examName);
        clearError(examDate);
        clearError(examDescription);

        if (!examName.value.trim()) {
            showError(examName, 'Vui lòng nhập tên kỳ thi');
            isValid = false;
        }
        if (!examDate.value.trim()) {
            showError(examDate, 'Vui lòng chọn ngày thi');
            isValid = false;
        }
        if (!examDescription.value.trim()) {
            showError(examDescription, 'Vui lòng nhập mô tả');
            isValid = false;
        }
        return isValid;
    }

    function saveCurrentExams() {
        const blocks = body.querySelectorAll('.block-info');
        listExams = Array.from(blocks).map((block) => {
            const examName = block.querySelector('.input-info input');
            const examDate = block.querySelector('.date-exam input');
            const examDescription = block.querySelector('.describe textarea');
            return {
                name: examName.value.trim(),
                date: examDate.value,
                description: examDescription.value.trim()
            };
        });
    }

    function renderExams() {
        body.innerHTML = '';
        listExams.forEach((exam, index) => {
            const blockInfo = document.createElement('div');
            blockInfo.className = 'block-info';
            blockInfo.innerHTML = `
                <div class="block-left">
                    <img src="../assets/icons/icon-info.png" alt="" />
                </div>
                <div class="block-right">
                    <div class="input-info">
                        <label>Tên kỳ thi</label>
                        <input type="text" value="${exam.name || ''}" placeholder="Nhập tên kỳ thi" />
                    </div>
                    <div class="date-exam">
                        <label>Ngày thi</label>
                        <input type="date" value="${exam.date || ''}" />
                    </div>
                    <div class="describe">
                        <label>Mô tả</label>
                        <textarea placeholder="Nhập mô tả">${exam.description || ''}</textarea>
                    </div>
                    <button class="btn-delete" data-index="${index}">
                        <img src="../assets/icons/trash.png" alt="" /> Xóa đầu mục
                    </button>
                </div>
            `;
            body.appendChild(blockInfo);
        });
        numberProgramme.textContent = listExams.length;
        numberExams.textContent = listExams.length;
    }

    function addExamBlock() {
        saveCurrentExams();
        listExams.push({ name: '', date: '', description: '' });
        renderExams();
    }

    function deleteExam(index) {
        Swal.fire({
            title: 'Xác nhận xóa',
            text: 'Bạn có chắc muốn xóa lịch thi này?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Xóa',
            cancelButtonText: 'Hủy'
        }).then((result) => {
            if (result.isConfirmed) {
                listExams.splice(index, 1);
                course.exams = listExams;
                const courseIndex = listCourseOffline.findIndex(c => c.id === courseId);
                listCourseOffline[courseIndex] = course;
                localStorage.setItem('listCourseOffline', JSON.stringify(listCourseOffline));
                renderExams();
                showAlert('success', 'Xóa lịch thi thành công!');
            }
        });
    }

    btnAdd.addEventListener('click', addExamBlock);
    home.addEventListener('click', function() {
        window.location.href = `../pages/e-learning-course.html?courseId=${courseId}`;
    });
    btnSave.addEventListener('click', function() {
        const blocks = body.querySelectorAll('.block-info');
        let isValid = true;
        blocks.forEach((block) => {
            if (!validateExam(block)) isValid = false;
        });
        if (!isValid) return;
        saveCurrentExams();
        course.exams = listExams;
        const courseIndex = listCourseOffline.findIndex(c => c.id === courseId);
        listCourseOffline[courseIndex] = course;
        localStorage.setItem('listCourseOffline', JSON.stringify(listCourseOffline));
        showAlert('success', 'Lưu thông tin lịch thi thành công!');
    });
    btnCancel.addEventListener('click', function() {
        window.location.href = `../pages/e-learning-course.html?courseId=${courseId}`;
    });

    body.addEventListener('click', (e) => {
        const index = e.target.closest('button')?.getAttribute('data-index');
        if (e.target.closest('.btn-delete') && index !== null) {
            deleteExam(parseInt(index));
        }
    });

    renderExams();

    const sidebarLinks = document.querySelectorAll('.sidebar a');
    sidebarLinks.forEach(link => {
        const baseHref = link.getAttribute('href');
        if (baseHref) {
            link.setAttribute('href', `${baseHref}?courseId=${courseId}`);
        }
    });
});