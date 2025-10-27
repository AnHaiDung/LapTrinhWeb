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

    let listStudyProgram = course.studyPrograms || [];
    console.log('Initial listStudyProgram:', listStudyProgram);

    const numberProgrammeElements = document.querySelectorAll('.number-programme');
    numberProgrammeElements.forEach(el => {
        el.textContent = listStudyProgram.length;
    });

    const body = document.querySelector('#body');
    const btnAdd = document.querySelector('#btn-add');
    const btnSave = document.querySelector('#btn-save');
    const btnCancel = document.querySelector('.btn-cancel');
    const home = document.querySelector("#home");

    const sidebarLinks = document.querySelectorAll('.sidebar a');
    sidebarLinks.forEach(link => {
        const baseHref = link.getAttribute('href');
        if (baseHref) {
            link.setAttribute('href', `${baseHref}?courseId=${courseId}`);
        }
    });

    function saveCurrentPrograms() {
        const titleInputs = document.querySelectorAll('.title-input');
        const descriptionInputs = document.querySelectorAll('.description-input');
        listStudyProgram = Array.from(titleInputs).map((titleInput, index) => ({
            title: titleInput.value.trim(),
            description: descriptionInputs[index].value.trim()
        }));
    }

    function renderStudyPrograms() {
        body.innerHTML = '';
        listStudyProgram.forEach((program, index) => {
            const div = document.createElement('div');
            div.className = 'block-info';
            div.innerHTML = `
                <div class="block-left">
                    <img src="../assets/icons/icon-info.png" alt="" />
                </div>
                <div class="block-right">
                    <div class="input-info">
                        <label for="">Tên đầu mục</label>
                        <input type="text" value="${program.title || ''}" class="title-input" />
                    </div>
                    <div class="describe">
                        <label for="">Mô tả</label>
                        <textarea class="description-input">${program.description || ''}</textarea>
                    </div>
                    <button class="btn-delete" data-index="${index}">
                        <img src="../assets/icons/trash.png" alt="" /> Xóa đầu mục
                    </button>
                </div>
            `;
            body.appendChild(div);
        });

        numberProgrammeElements.forEach(el => {
            el.textContent = listStudyProgram.length;
        });

        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                listStudyProgram.splice(index, 1);
                renderStudyPrograms();
            });
        });
    }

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

    function validateProgram(block) {
        let isValid = true;
        const titleInput = block.querySelector('.title-input');
        const descriptionInput = block.querySelector('.description-input');

        titleInput.classList.remove('error');
        descriptionInput.classList.remove('error');
        const errorMessages = block.querySelectorAll('.error-message');
        errorMessages.forEach(msg => msg.remove());

        if (!titleInput.value.trim()) {
            titleInput.classList.add('error');
            const errorMessage = document.createElement('div');
            errorMessage.className = 'error-message';
            errorMessage.textContent = 'Vui lòng nhập tên đầu mục';
            titleInput.parentNode.appendChild(errorMessage);
            isValid = false;
        }
        if (!descriptionInput.value.trim()) {
            descriptionInput.classList.add('error');
            const errorMessage = document.createElement('div');
            errorMessage.className = 'error-message';
            errorMessage.textContent = 'Vui lòng nhập mô tả';
            descriptionInput.parentNode.appendChild(errorMessage);
            isValid = false;
        }
        return isValid;
    }

    renderStudyPrograms();

    btnAdd.addEventListener('click', function() {
        saveCurrentPrograms();
        listStudyProgram.push({ title: '', description: '' });
        renderStudyPrograms();
    });

    home.addEventListener('click', function() {
        window.location.href = `../pages/e-learning-course.html?courseId=${courseId}`;
    });

    btnSave.addEventListener('click', function() {
        const blocks = document.querySelectorAll('.block-info');
        let isValid = true;

        blocks.forEach(block => {
            if (!validateProgram(block)) {
                isValid = false;
            }
        });

        if (!isValid) {
            showAlert('error', 'Vui lòng điền đầy đủ thông tin cho tất cả đầu mục!');
            return;
        }

        saveCurrentPrograms();
        course.studyPrograms = listStudyProgram;
        const courseIndex = listCourseOffline.findIndex(c => c.id === courseId);
        listCourseOffline[courseIndex] = course;
        localStorage.setItem('listCourseOffline', JSON.stringify(listCourseOffline));
        showAlert('success', 'Cập nhật chương trình học thành công!');
    });

    btnCancel.addEventListener('click', function() {
        Swal.fire({
            title: 'Xác nhận hủy',
            text: 'Bạn có chắc muốn hủy? Các thay đổi sẽ không được lưu!',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Đồng ý',
            cancelButtonText: 'Hủy'
        }).then((result) => {
            if (result.isConfirmed) {
                showAlert('info', 'Đã hủy cập nhật chương trình học!');
                window.location.href = `../pages/e-learning-course.html?courseId=${courseId}`;
            }
        });
    });
});