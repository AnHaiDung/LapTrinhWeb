document.addEventListener('DOMContentLoaded', () => {
const urlParams = new URLSearchParams(window.location.search);
const examId = urlParams.get('examId')?.trim();

const exams = JSON.parse(localStorage.getItem('exams')) || [];
const exam = exams.find(ex => ex.id === examId);

if (!exam) {
    document.querySelector('#information-exam').innerHTML = 'Không tìm thấy kỳ thi này.';
    return;
}

// Hiển thị thông tin kỳ thi
const examInfo = document.querySelector('#information-exam');
examInfo.innerHTML = `
    <div class="information-header">Thông tin kỳ thi</div>
    <br>
    <div class="information">
        <div>
            <p class="label">Mã kỳ thi:</p>
            <p>${exam.id || 'Không có'}</p>
            <br>
            <p class="label">Trạng thái:</p>
            <p>${exam.status || 'Chưa xác định'}</p>
        </div>
        <div>
            <span class="label">Ngày thi:</span>
            <p>${exam.date || 'Chưa có'}</p>
            <br>
            <p class="label">Khóa học:</p>
            <a class="active-detail" href="">${exam.course || 'Chưa có'}</a>
        </div>
    </div>
    <br>
    <div>
        <p>Mô tả</p>    
        <p>${exam.description || 'Chưa có mô tả'}</p>
    </div>
`;

// LẤY TOÀN BỘ HỌC VIÊN TỪ TẤT CẢ KHÓA HỌC
const courses = JSON.parse(localStorage.getItem('listCourseOffline')) || [];
let students = [];
courses.forEach(course => {
    if (Array.isArray(course.students)) {
        students = students.concat(course.students);
    }
});

// Hiển thị số lượng học viên
const studentCount = document.querySelector('.count-student');
if (studentCount) {
    studentCount.textContent = `${students.length}`;
}

// Hiển thị bảng học viên
const tbody = document.querySelector('tbody');
if (tbody) {
    tbody.innerHTML = '';
    if (students.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5">Không có học viên nào.</td></tr>`;
    } else {
        students.forEach(student => {
            const row = `
                <tr>
                    <td><input type="checkbox" /></td>
                    <td>${student.id || 'N/A'}</td>
                    <td>${student.name || 'N/A'}</td>
                    <td>${student.email || 'N/A'}</td>
                    <td><input type="checkbox" /></td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    }
}

// Hiển thị thông tin người đăng nhập
const userLogin = JSON.parse(localStorage.getItem('userLogin')) || {};
const nameUser = document.querySelector('#name-user-login');
const emailUser = document.querySelector('#email-user-login');
const imgUser = document.querySelector('#img-user-login');

if (nameUser && emailUser && imgUser) {
    nameUser.textContent = userLogin.fullname || 'Khách';
    emailUser.textContent = userLogin.email || 'khach@gmail.com';
    imgUser.src = userLogin.imgUser || '../assets/images/avatar-login.png';
}

const logOff = document.querySelector('#log-out');
if (logOff) {
    logOff.addEventListener('click', (e) => {
        e.preventDefault();
        Swal.fire({
            title: 'Bạn có chắc muốn đăng xuất?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Đăng xuất',
            cancelButtonText: 'Hủy',
            reverseButtons: true
        }).then((result) => {
            if (result.isConfirmed) {
                localStorage.removeItem('userLogin');
                window.location.href = 'home.html';
            }
        });
    });
}

// Gọi phân trang
renderPagination(students);
});

// Hàm phân trang
function renderPagination(students) {
const recordsPerPage = 5;
let currentPage = 1;
let totalPage = Math.ceil(students.length / recordsPerPage);

const pageInfo = document.querySelector('.page-info');
if (pageInfo) {
    pageInfo.textContent = `Trang ${currentPage} trong ${totalPage}`;
}

const btnPrev = document.querySelector('.prev-page');
const btnNext = document.querySelector('.next-page');

if (btnPrev) {
    btnPrev.disabled = currentPage === 1;
    btnPrev.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderStudents(students, currentPage, recordsPerPage);
            pageInfo.textContent = `Trang ${currentPage} trong ${totalPage}`;
            btnPrev.disabled = currentPage === 1;
            btnNext.disabled = currentPage === totalPage;
        }
    });
}

if (btnNext) {
    btnNext.disabled = currentPage === totalPage;
    btnNext.addEventListener('click', () => {
        if (currentPage < totalPage) {
            currentPage++;
            renderStudents(students, currentPage, recordsPerPage);
            pageInfo.textContent = `Trang ${currentPage} trong ${totalPage}`;
            btnPrev.disabled = currentPage === 1;
            btnNext.disabled = currentPage === totalPage;
        }
    });
}

renderStudents(students, currentPage, recordsPerPage);
}

function renderStudents(students, currentPage, recordsPerPage) {
const tbody = document.querySelector('tbody');
tbody.innerHTML = '';

const start = (currentPage - 1) * recordsPerPage;
const end = start + recordsPerPage;
const paginated = students.slice(start, end);

paginated.forEach(student => {
    const row = `
        <tr>
            <td><input type="checkbox" /></td>
            <td>${student.id || ''}</td>
            <td>${student.name || ''}</td>
            <td>${student.email || ''}</td>
            <td><input type="checkbox" /></td>
        </tr>
    `;
    tbody.innerHTML += row;
});
}