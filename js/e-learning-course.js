document.addEventListener('DOMContentLoaded', function() {
    // Lấy courseId từ URL
    const urlParams = new URLSearchParams(window.location.search);
    const courseId = urlParams.get('courseId');

    // Lấy danh sách khóa học từ localStorage
    let listCourseOffline = JSON.parse(localStorage.getItem('listCourseOffline')) || [];
    console.log('listCourseOffline:', listCourseOffline);

    // Kiểm tra xem courseId hợp lệ và khóa học tồn tại
    const course = listCourseOffline.find(course => course.id === courseId);
    if (!courseId || !course) {
        document.querySelector('.main-content').innerHTML = '<h2>Khóa học không tồn tại</h2>';
        console.error('Invalid courseId or course not found:', courseId);
        return;
    }

    // Lấy chỉ số của khóa học để hiển thị mã khóa học
    const courseIndex = listCourseOffline.indexOf(course) + 1;

    // Cập nhật tiêu đề trang
    const titleElement = document.querySelector('h1');
    if (titleElement) {
        titleElement.textContent = course.name || 'Không có tên';
    } else {
        console.warn('Title element (h1) not found');
    }

    // Cập nhật breadcrumb
    const breadcrumbText = document.querySelectorAll('.breadcrumb-text');
    if (breadcrumbText.length >= 2) {
        breadcrumbText[0].textContent = 'Danh sách khóa học';
        breadcrumbText[1].textContent = course.name || 'Không có tên';
    } else {
        console.warn('Breadcrumb elements not found');
    }

    // Cập nhật thông tin chung bằng class
    const courseCode = document.querySelector('.course-code');
    const learningFormat = document.querySelector('.learning-format');
    const startDate = document.querySelector('.start-date');
    const endDate = document.querySelector('.end-date');
    const sessionCount = document.querySelector('.session-count');
    const hoursPerSession = document.querySelector('.hours-per-session');
    const classSize = document.querySelector('.class-size');
    const center = document.querySelector('.center');
    const targetAudience = document.querySelector('.target-audience');
    const jobField = document.querySelector('.job-field');
    const description = document.querySelector('.description');
    const home = document.querySelector("#home");

    // Kiểm tra và cập nhật từng phần tử
    if (courseCode) courseCode.textContent = `TK00${courseIndex}`;
    else console.warn('Element .course-code not found');

    if (learningFormat) learningFormat.textContent = 'Offline';
    else console.warn('Element .learning-format not found');

    if (startDate) startDate.textContent = course.startDate || 'Chưa xác định';
    else console.warn('Element .start-date not found');

    if (endDate) endDate.textContent = course.endDate || 'Chưa xác định';
    else console.warn('Element .end-date not found');

    if (sessionCount) sessionCount.textContent = course.sessionCount || '0';
    else console.warn('Element .session-count not found');

    if (hoursPerSession) hoursPerSession.textContent = course.hoursPerSession || '0';
    else console.warn('Element .hours-per-session not found');

    if (classSize) classSize.textContent = course.classSize || '0';
    else console.warn('Element .class-size not found');

    if (center) center.textContent = course.center || 'Chưa xác định';
    else console.warn('Element .center not found');

    if (targetAudience) targetAudience.textContent = course.targetAudience || 'Chưa xác định';
    else console.warn('Element .target-audience not found');

    if (jobField) jobField.textContent = course.jobField || 'Chưa xác định';
    else console.warn('Element .job-field not found');

    if (description) description.textContent = course.description || 'Không có mô tả';
    else console.warn('Element .description not found');

    // Lấy danh sách chương trình học, yêu cầu đầu vào, học viên và lịch thi từ course
    const listStudyProgram = course.studyPrograms || [];
    const listInputRequest = course.inputRequests || [];
    const listStudents = course.students || [];
    const listExams = course.exams || [];

    // Cập nhật số lượng
    const studyProgramBox = document.querySelector('#study-program');
    const inputRequestBox = document.querySelector('#input-request');
    const studentsBox = document.querySelector('#students');
    const examScheduleBox = document.querySelector('#exam-schedule');
    const numberStudents = document.querySelector('.number-studen');

    if (studyProgramBox) {
        studyProgramBox.innerHTML = `<p>Chương trình học</p><p class="number-user">${listStudyProgram.length}</p>`;
    }
    if (inputRequestBox) {
        inputRequestBox.innerHTML = `<p>Yêu cầu đầu vào</p><p class="number-user">${listInputRequest.length}</p>`;
    }
    if (studentsBox) {
        studentsBox.innerHTML = `<p>Học viên</p><p class="number-user">${listStudents.length}</p>`;
    }
    if (examScheduleBox) {
        examScheduleBox.innerHTML = `<p>Lịch thi</p><p class="number-user">${listExams.length}</p>`;
    }
    if (numberStudents) {
        numberStudents.textContent = listStudents.length;
    }

    // Cập nhật nội dung chương trình học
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
                        <p class="title-right">${program.title}</p>
                        <p class="paragraph">${program.description.replace(/\n/g, '<br>')}</p>
                    </div>
                `;
                studyProgramSection.appendChild(div);
            });
        }
    }

    // Cập nhật nội dung yêu cầu đầu vào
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
                        <p class="title-right">${request.title}</p>
                        <p class="paragraph">${request.description.replace(/\n/g, '<br>')}</p>
                    </div>
                `;
                inputRequestSection.appendChild(div);
            });
        }
    }

    // Cập nhật bảng học viên
    const studentsTableBody = document.querySelector('.user-table tbody');
    if (studentsTableBody) {
        studentsTableBody.innerHTML = '';
        if (listStudents.length === 0) {
            studentsTableBody.innerHTML = '<tr><td colspan="5">Chưa có học viên nào.</td></tr>';
        } else {
            listStudents.forEach(student => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><input type="checkbox" /></td>
                    <td>${student.id || 'TK00' + (listStudents.indexOf(student) + 1)}</td>
                    <td class="td-name">
                        <img class="avatar-students" src="../assets/images/Avatar-students.png" alt="" />
                        ${student.name || 'Không có tên'}
                    </td>
                    <td>${student.email || 'Không có email'}</td>
                    <td class="actions">
                        <img src="../assets/icons/trash-icon.png" alt="Xoá" title="Xoá" />
                        <img src="../assets/icons/pen.png" alt="Sửa" title="Sửa" />
                    </td>
                `;
                studentsTableBody.appendChild(tr);
            });
        }
    }

    // Cập nhật phần lịch thi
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
                        <p class="paragraph">${exam.description || 'Không có mô tả'}</p>
                    </div>
                `;
                blockInfo.appendChild(blockInfoDetail);
            });
        }
        examSection.appendChild(blockInfo);
    }

    // Xử lý các nút điều hướng
    const btnUpdate = document.querySelector('#btn-update');
    const btnGeneralInformation = document.querySelector('#general-information');
    const btnStudyProgram = document.querySelector('#study-program');
    const btnInputRequest = document.querySelector('#input-request');
    const btnStudents = document.querySelector('#students');
    const btnExamSchedule = document.querySelector('#exam-schedule');

    if (btnUpdate) {
        btnUpdate.addEventListener('click', function() {
            window.location.href = `../pages/general-information.html?courseId=${courseId}`;
        });
    }

    if (btnGeneralInformation) {
        btnGeneralInformation.addEventListener('click', function(e) {
            e.preventDefault();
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
        btnExamSchedule.addEventListener('click', function() {
            window.location.href = `../pages/show-exam-schedule.html?courseId=${courseId}`;
        });
    }

    if (home) {
        home.addEventListener('click', function() {
            window.location.href = "office-course-manager.html";
        });
    }
});