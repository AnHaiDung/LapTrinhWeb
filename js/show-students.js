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

    let listStudents = course.students || [];

    const studentsBox = document.querySelector('#students');
    const numberStudents = document.querySelector('.number-studen');
    if (studentsBox) {
        studentsBox.innerHTML = `<p>Học viên</p><p class="number-user">${listStudents.length}</p>`;
    }
    if (numberStudents) {
        numberStudents.textContent = listStudents.length;
    }

    let currentPage = 1;
    const itemsPerPage = 5;

    function displayStudents(page) {
        const tableBody = document.querySelector('.user-table tbody');
        if (tableBody) {
            tableBody.innerHTML = '';
            const startIndex = (page - 1) * itemsPerPage;
            const endIndex = startIndex + itemsPerPage;
            const paginatedStudents = listStudents.slice(startIndex, endIndex);

            if (listStudents.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="5">Chưa có học viên nào.</td></tr>';
            } else if (paginatedStudents.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="5">Không có thêm học viên.</td></tr>';
            } else {
                paginatedStudents.forEach(student => {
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
                    tableBody.appendChild(tr);
                });
            }

            updatePagination();
        }
    }

    function updatePagination() {
        const totalPages = Math.ceil(listStudents.length / itemsPerPage);
        const pageInfo = document.querySelector('.page-info');
        const prevBtn = document.querySelector('.page-btn.prev');
        const nextBtn = document.querySelector('.page-btn.next');

        if (pageInfo) {
            pageInfo.textContent = `Trang ${currentPage} trong ${totalPages}`;
        }
        if (prevBtn) {
            prevBtn.disabled = currentPage === 1;
        }
        if (nextBtn) {
            nextBtn.disabled = currentPage === totalPages || totalPages === 0;
        }
    }

    const prevBtn = document.querySelector('.page-btn.prev');
    const nextBtn = document.querySelector('.page-btn.next');

    if (prevBtn) {
        prevBtn.addEventListener('click', function() {
            if (currentPage > 1) {
                currentPage--;
                displayStudents(currentPage);
            }
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', function() {
            const totalPages = Math.ceil(listStudents.length / itemsPerPage);
            if (currentPage < totalPages) {
                currentPage++;
                displayStudents(currentPage);
            }
        });
    }

    displayStudents(currentPage);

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
        btnStudents.addEventListener('click', function(e) {
            e.preventDefault();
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