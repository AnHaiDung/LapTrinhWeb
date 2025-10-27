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

    let listStudyProgram = course.studyPrograms || [];

    const studyProgramBox = document.querySelector('#study-program');
    if (studyProgramBox) {
        studyProgramBox.innerHTML = `<p>Chương trình học</p><p class="number-user">${listStudyProgram.length}</p>`;
    }

    const studyProgramSection = document.querySelector('.study-program');
    if (studyProgramSection) {
        studyProgramSection.innerHTML = '<p class="title-program">Chương trình học</p>';
        if (listStudyProgram.length === 0) {
            studyProgramSection.innerHTML += '<p class="paragraph">Chưa có chương trình học nào.</p>';
        } else {
            listStudyProgram.forEach(program => {
                const div = document.createElement('div');
                div.className = 'block-program';
                div.innerHTML = `
                    <div class="left">
                        <img src="../assets/icons/Icon-wrap.png" alt="" />
                    </div>
                    <div class="right">
                        <p class="title-right">${program.title || 'Không có tiêu đề'}</p>
                        <p class="paragraph">${(program.description || 'Không có mô tả').replace(/\n/g, '<br>')}</p>
                    </div>
                `;
                studyProgramSection.appendChild(div);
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
        });
    }

    if (btnInputRequest) {
        btnInputRequest.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = `../pages/show-input-request.html?courseId=${courseId}`;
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