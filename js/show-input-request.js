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

    const titleElement = document.querySelector('h1');
    if (titleElement) {
        titleElement.textContent = course.name || 'Không có tên';
    } else {
        console.warn('Title element (h1) not found');
    }

    const breadcrumbText = document.querySelectorAll('.breadcrumb-text');
    if (breadcrumbText.length >= 2) {
        breadcrumbText[0].textContent = 'Danh sách khóa học';
        breadcrumbText[1].textContent = course.name || 'Không có tên';
    } else {
        console.warn('Breadcrumb elements not found');
    }

    let listInputRequest = course.inputRequests || [];

    const inputRequestBox = document.querySelector('#input-request');
    if (inputRequestBox) {
        inputRequestBox.innerHTML = `<p>Yêu cầu đầu vào</p><p class="number-user">${listInputRequest.length}</p>`;
    }

    const inputRequestSection = document.querySelector('.input-reques');
    if (inputRequestSection) {
        inputRequestSection.innerHTML = '<p class="title-reques">Yêu cầu đầu vào</p>';
        if (listInputRequest.length === 0) {
            inputRequestSection.innerHTML += '<p class="paragraph">Chưa có yêu cầu đầu vào nào.</p>';
        } else {
            listInputRequest.forEach(request => {
                const div = document.createElement('div');
                div.className = 'block-reques';
                div.innerHTML = `
                    <div class="left">
                        <img src="../assets/icons/Icon-wrap.png" alt="" />
                    </div>
                    <div class="right">
                        <p class="title-right">${request.title || 'Không có tiêu đề'}</p>
                        <p class="paragraph">${(request.description || 'Không có mô tả').replace(/\n/g, '<br>')}</p>
                    </div>
                `;
                inputRequestSection.appendChild(div);
            });
        }
    }

    const btnUpdate = document.querySelector("#btn-update");
    const btnGeneralInformation = document.querySelector("#general-information");
    const btnStudyProgram = document.querySelector("#study-program");
    const btnInputRequest = document.querySelector("#input-request");
    const btnStudents = document.querySelector("#students");
    const btnExamSchedule = document.querySelector("#exam-schedule");
    const home = document.querySelector("#home");

    if (btnUpdate) {
        btnUpdate.addEventListener('click', function() {
            window.location.href = `../pages/general-information.html?courseId=${courseId}`;
        });
    }

    if (btnGeneralInformation) {
        btnGeneralInformation.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = `../pages/e-learning-course.html?courseId=${courseId}`;
        });
    }

    if (btnStudyProgram) {
        btnStudyProgram.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = `../pages/show-study-program.html?courseId=${courseId}`;
        });
    }

    if (btnInputRequest) {
        btnInputRequest.addEventListener('click', function(e) {
            e.preventDefault();
        });
    }

    if (btnStudents) {
        btnStudents.addEventListener('click', function() {
            window.location.href = `../pages/show-students.html?courseId=${courseId}`;
        });
    }

    if (btnExamSchedule) {
        btnExamSchedule.addEventListener('click', function() {
            window.location.href = `../pages/show-exam-schedule.html?courseId=${courseId}`;
        });
    }

    if (home) {
        home.addEventListener('click', function() {
            window.location.href = "office-course-manager.html";
        });
    }

    const sidebarLinks = document.querySelectorAll('.sidebar a');
    sidebarLinks.forEach(link => {
        const baseHref = link.getAttribute('href');
        if (baseHref) {
            link.setAttribute('href', `${baseHref}?courseId=${courseId}`);
        }
    });
});