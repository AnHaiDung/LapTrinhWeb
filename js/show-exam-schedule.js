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

    let listExams = course.exams || [];

    const examScheduleBox = document.querySelector('#exam-schedule');
    if (examScheduleBox) {
        examScheduleBox.innerHTML = `<p>Lịch thi</p><p class="number-user">${listExams.length}</p>`;
    }

    const examSection = document.querySelector('.block-exam');
    if (examSection) {
        examSection.innerHTML = '<p class="title-exam">Lịch thi</p>';
        const blockInfo = document.createElement('div');
        blockInfo.className = 'block-info';
        if (listExams.length === 0) {
            blockInfo.innerHTML = '<p class="paragraph">Chưa có lịch thi nào.</p>';
        } else {
            listExams.forEach((exam, index) => {
                const blockInfoDetail = document.createElement('div');
                blockInfoDetail.className = 'block-info-detail';
                blockInfoDetail.innerHTML = `
                    <div class="detail-left${index % 2 === 0 ? '' : '-finish'}">
                        <img src="../assets/icons/Calendar-exam${index % 2 === 0 ? '' : '-finish'}.png" alt="" />
                    </div>
                    <div class="detail-right">
                        <p class="date">${exam.date || 'Chưa xác định'}</p>
                        <div class="exam">
                            <p>${exam.name || 'Không có tên'}</p>
                            <img src="../assets/icons/external-link.png" alt="" />
                        </div>
                        <p class="paragraph">${(exam.description || 'Không có mô tả').replace(/\n/g, '<br>')}</p>
                    </div>
                `;
                blockInfo.appendChild(blockInfoDetail);
            });
        }
        examSection.appendChild(blockInfo);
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
            window.location.href = `../pages/show-input-request.html?courseId=${courseId}`;
        });
    }

    if (btnStudents) {
        btnStudents.addEventListener('click', function() {
            window.location.href = `../pages/show-students.html?courseId=${courseId}`;
        });
    }

    if (btnExamSchedule) {
        btnExamSchedule.addEventListener('click', function(e) {
            e.preventDefault();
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