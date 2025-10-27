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

    const btnAdd = document.querySelector("#btn-add");
    const btnSave = document.querySelector("#btn-save");
    const btnCancel = document.querySelector(".btn-cancel");
    const body = document.querySelector("#body");
    const numberProgramme = document.querySelector(".number-programme");
    const sidebarNumber = document.querySelector(".block-link-input div");
    const home = document.querySelector("#home");

    let listInputRequest = course.inputRequests || [];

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

    function clearError(inputElement) {
        inputElement.classList.remove('error');
        const errorMessage = inputElement.parentNode.querySelector('.error-message');
        if (errorMessage) {
            errorMessage.remove();
        }
    }

    function validateBlock(block) {
        let isValid = true;
        const titleInput = block.querySelector('.input-info input');
        const descInput = block.querySelector('.describe .description-input');

        clearError(titleInput);
        clearError(descInput);

        if (!titleInput.value.trim()) {
            showError(titleInput, 'Vui lòng nhập tên đầu mục');
            isValid = false;
        }
        if (!descInput.value.trim()) {
            showError(descInput, 'Vui lòng nhập mô tả');
            isValid = false;
        }
        return isValid;
    }

    function updateCounter() {
        const count = listInputRequest.length;
        numberProgramme.textContent = count;
        sidebarNumber.textContent = count;
    }

    function renderInputRequests() {
        body.innerHTML = '';
        listInputRequest.forEach((request, index) => {
            const div = document.createElement('div');
            div.className = 'block-info';
            div.innerHTML = `
                <div class="block-left">
                    <img src="../assets/icons/icon-info.png" alt="" />
                </div>
                <div class="block-right">
                    <div class="input-info">
                        <label for="">Tên đầu mục</label>
                        <input type="text" value="${request.title || ''}" class="title-input" />
                    </div>
                    <div class="describe">
                        <label for="">Mô tả</label>
                        <textarea class="description-input">${request.description || ''}</textarea>
                    </div>
                    <button class="btn-delete" data-index="${index}">
                        <img src="../assets/icons/trash.png" alt="" /> Xóa đầu mục
                    </button>
                </div>
            `;
            body.appendChild(div);

            const btnDelete = div.querySelector('.btn-delete');
            btnDelete.addEventListener('click', () => {
                Swal.fire({
                    title: 'Xác nhận xóa',
                    text: 'Bạn có chắc muốn xóa đầu mục này?',
                    icon: 'warning',
                    showCancelButton: true,
                    confirmButtonText: 'Xóa',
                    cancelButtonText: 'Hủy'
                }).then((result) => {
                    if (result.isConfirmed) {
                        listInputRequest.splice(index, 1);
                        course.inputRequests = listInputRequest;
                        const courseIndex = listCourseOffline.findIndex(c => c.id === courseId);
                        listCourseOffline[courseIndex] = course;
                        localStorage.setItem('listCourseOffline', JSON.stringify(listCourseOffline));
                        renderInputRequests();
                        updateCounter();
                        showAlert('success', 'Xóa đầu mục thành công!');
                    }
                });
            });

            const titleInput = div.querySelector('.input-info input');
            const descInput = div.querySelector('.describe .description-input');

            titleInput.addEventListener('input', function() {
                if (this.value.trim()) {
                    clearError(this);
                }
                listInputRequest[index].title = this.value.trim();
            });

            descInput.addEventListener('input', function() {
                if (this.value.trim()) {
                    clearError(this);
                }
                listInputRequest[index].description = this.value.trim();
            });
        });
        updateCounter();
    }

    btnAdd.addEventListener('click', function() {
        const newRequest = { title: '', description: '' };
        listInputRequest.push(newRequest);
        renderInputRequests();
    });

    home.addEventListener('click', function() {
        window.location.href = `../pages/e-learning-course.html?courseId=${courseId}`;
    });

    btnSave.addEventListener('click', function() {
        const blocks = body.querySelectorAll('.block-info');
        let newListInputRequest = [];

        blocks.forEach(block => {
            const titleInput = block.querySelector('.input-info input');
            const descInput = block.querySelector('.describe .description-input');
            newListInputRequest.push({
                title: titleInput.value.trim(),
                description: descInput.value.trim()
            });
        });

        let isValid = true;
        blocks.forEach(block => {
            if (!validateBlock(block)) {
                isValid = false;
            }
        });

        if (!isValid) {
            showAlert('error', 'Vui lòng kiểm tra và điền đầy đủ thông tin!');
            return;
        }

        listInputRequest = newListInputRequest;
        course.inputRequests = listInputRequest;
        const courseIndex = listCourseOffline.findIndex(c => c.id === courseId);
        listCourseOffline[courseIndex] = course;
        localStorage.setItem('listCourseOffline', JSON.stringify(listCourseOffline));
        showAlert('success', 'Lưu thông tin đầu mục thành công!');
    });

    btnCancel.addEventListener('click', function() {
        showAlert('info', 'Đã hủy cập nhật yêu cầu đầu vào!');
        window.location.href = `../pages/e-learning-course.html?courseId=${courseId}`;
    });

    renderInputRequests();

    const sidebarLinks = document.querySelectorAll('.sidebar a');
    sidebarLinks.forEach(link => {
        const baseHref = link.getAttribute('href');
        if (baseHref) {
            link.setAttribute('href', `${baseHref}?courseId=${courseId}`);
        }
    });
});