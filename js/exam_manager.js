const modal = document.querySelector('.modal-admin-exam');
const addExamBtn = document.querySelector('.btn-add-account');
const closeBtn = document.querySelector('.close-btn');
const cancelBtn = document.querySelector('.cancel-btn');
const submitBtn = document.querySelector('.submit-btn');
const modalHeader = document.querySelector('.modal-header .header');
const searchInput = document.querySelector('.search-user .iput-search');
const prevPageBtn = document.querySelector('.page-btn.prev');
const nextPageBtn = document.querySelector('.page-btn.next');
const pageInfo = document.querySelector('.page-info');
const tableBody = document.querySelector('.user-table tbody');

// Xử lý hiển thị thông tin người dùng đăng nhập
let nameUser = document.querySelector("#name-user-login");
let emailUser = document.querySelector("#email-user-login");
let imgUser = document.querySelector("#img-user-login");
let userLogin = JSON.parse(localStorage.getItem("userLogin")) || {};
    nameUser.textContent = userLogin.fullname;
    emailUser.textContent = userLogin.email;
    imgUser.src = userLogin.imgUser || "../assets/images/avatar-login.png";
// Xử lý đăng xuất
let logOff = document.querySelector("#log-out");
logOff.addEventListener("click", function (e) {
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
            localStorage.removeItem("userLogin");
            window.location.href = "home.html";
        }
    });
});

// Tải danh sách người dùng từ localStorage
let users = JSON.parse(localStorage.getItem("user")) || [];

// Khởi tạo danh sách kỳ thi từ localStorage hoặc mảng rỗng
let exams = JSON.parse(localStorage.getItem('exams')) || [];
let filteredExams = [...exams];
let currentPage = 1;
const itemsPerPage = 5;
let isEditing = false;
let editingExamId = null;

// Lưu danh sách kỳ thi vào localStorage
function saveExams() {
    localStorage.setItem('exams', JSON.stringify(exams));
}

// Tải danh sách đối tác từ localStorage và điền vào select
function loadPartners() {
    const partnerSelect = document.getElementById('exam-partner');
    const partners = JSON.parse(localStorage.getItem('partnerList')) || [];
    
    partnerSelect.innerHTML = '<option value="" disabled selected>Chọn đối tác</option>';
    
    if (partners.length === 0) {
        const option = document.createElement('option');
        option.value = "";
        option.textContent = "Chưa có đối tác nào";
        option.disabled = true;
        partnerSelect.appendChild(option);
    } else {
        partners.forEach(partner => {
            const option = document.createElement('option');
            option.value = partner.namePartner;
            option.textContent = partner.namePartner;
            partnerSelect.appendChild(option);
        });
    }
}

// Tải danh sách khóa học từ localStorage và điền vào select
function loadCourses() {
    const courseSelect = document.getElementById('exam-course');
    const courses = JSON.parse(localStorage.getItem('listCourseOffline')) || [];
    
    courseSelect.innerHTML = '<option value="" disabled selected>Chọn khóa học</option>';
    
    if (courses.length === 0) {
        const option = document.createElement('option');
        option.value = "";
        option.textContent = "Chưa có khóa học nào";
        option.disabled = true;
        courseSelect.appendChild(option);
    } else {
        courses.forEach(course => {
            const option = document.createElement('option');
            option.value = course.name;
            option.textContent = course.name;
            courseSelect.appendChild(option);
        });
    }
}

// Xử lý mở Modal
function openModal(mode = 'add', exam = null) {
    isEditing = mode === 'edit';
    modalHeader.textContent = isEditing ? 'Sửa kỳ thi' : 'Thêm kỳ thi';
    submitBtn.textContent = isEditing ? 'Cập nhật' : 'Tạo kỳ thi';

    loadPartners();
    loadCourses();

    if (isEditing && exam) {
        editingExamId = exam.id;
        document.getElementById('exam-name').value = exam.name;
        const [day, month, year] = exam.date.split('/');
        document.getElementById('exam-date').value = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        document.getElementById('exam-description').value = exam.description;
        document.getElementById('exam-course').value = exam.course || '';
        document.getElementById('exam-partner').value = exam.partner || '';
    } else {
        clearForm();
        editingExamId = null;
    }

    modal.style.display = 'block';
}

// Đóng Modal
function closeModal() {
    modal.style.display = 'none';
    clearForm();
    isEditing = false;
    editingExamId = null;
}

// Xóa dữ liệu trong form
function clearForm() {
    document.getElementById('exam-name').value = '';
    document.getElementById('exam-date').value = '';
    document.getElementById('exam-description').value = '';
    document.getElementById('exam-course').value = '';
    document.getElementById('exam-partner').value = '';
}

// Render bảng dữ liệu kỳ thi
function renderTable(data, page) {
    tableBody.innerHTML = '';
    if (data.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = `<td colspan="8" style="text-align: center;">Chưa có kỳ thi nào</td>`;
        tableBody.appendChild(row);
        return;
    }

    const start = (page - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const paginatedData = data.slice(start, end);

    paginatedData.forEach(exam => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="checkbox" /></td>
            <td>${exam.id}</td>
            <td class="exam-name" style="cursor: pointer;" data-id="${exam.id}">${exam.name}</td>
            <td>${exam.course}</td>
            <td>${exam.partner}</td>
            <td>${exam.date}</td>
            <td><span class="${exam.status === 'Hoàn thành' ? 'complete' : 'continue'}">${exam.status}</span></td>
            <td class="actions">
                <img src="../assets/icons/trash-icon.png" alt="Xoá" title="Xoá" class="delete-btn">
                <img src="../assets/icons/edit-icon.png" alt="Sửa" title="Sửa" class="edit-btn">
            </td>
        `;
        tableBody.appendChild(row);
    });

    document.querySelectorAll('.exam-name').forEach(nameCell => {
        nameCell.addEventListener('click', () => {
            const examId = nameCell.getAttribute('data-id');
            window.location.href = `exam_details.html?examId=${examId}`;
        });
    });

    updatePagination(data.length);
}

// Cập nhật thông tin phân trang
function updatePagination(totalItems) {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    pageInfo.textContent = `Trang ${currentPage} trong ${totalPages || 1}`;
    prevPageBtn.disabled = currentPage === 1;
    nextPageBtn.disabled = currentPage === totalPages || totalItems === 0;
}

// Chuyển đến trang tiếp theo
function goToNextPage() {
    if (currentPage < Math.ceil(filteredExams.length / itemsPerPage)) {
        currentPage++;
        renderTable(filteredExams, currentPage);
    }
}

// Chuyển đến trang trước
function goToPrevPage() {
    if (currentPage > 1) {
        currentPage--;
        renderTable(filteredExams, currentPage);
    }
}

// Tìm kiếm kỳ thi
function searchExams(keyword) {
    keyword = keyword.trim().toLowerCase();
    if (!keyword) {
        filteredExams = [...exams];
    } else {
        filteredExams = exams.filter(exam =>
            exam.name.toLowerCase().includes(keyword) ||
            exam.course.toLowerCase().includes(keyword) ||
            exam.partner.toLowerCase().includes(keyword)
        );
    }
    currentPage = 1;
    renderTable(filteredExams, currentPage);
}

// Xử lý gửi thông tin kỳ thi
function handleSubmit(e) {
    e.preventDefault();

    const examName = document.getElementById('exam-name').value;
    const examDate = document.getElementById('exam-date').value;
    const examDescription = document.getElementById('exam-description').value;
    const examCourse = document.getElementById('exam-course').value;
    const examPartner = document.getElementById('exam-partner').value;

    if (!examName || !examDate || !examCourse || !examPartner) {
        alert('Vui lòng điền đầy đủ thông tin bắt buộc! (Tên kỳ thi, ngày, khóa học, đối tác)');
        return;
    }

    const courses = JSON.parse(localStorage.getItem('listCourseOffline')) || [];
    let allStudents = [];
    courses.forEach(course => {
        if (Array.isArray(course.students)) {
            allStudents = allStudents.concat(course.students);
        }
    });

    if (isEditing) {
        const exam = exams.find(ex => ex.id === editingExamId);
        if (exam) {
            exam.name = examName;
            exam.date = new Date(examDate).toLocaleDateString('vi-VN');
            exam.description = examDescription || 'Chưa có mô tả';
            exam.course = examCourse;
            exam.partner = examPartner;
            exam.students = allStudents;
            filteredExams = filteredExams.map(ex => (ex.id === editingExamId ? exam : ex));
        }
    } else {
        const newExam = {
            id: `TK${Math.floor(100000 + Math.random() * 900000)}`,
            name: examName,
            course: examCourse,
            partner: examPartner,
            date: new Date(examDate).toLocaleDateString('vi-VN'),
            status: 'Đang diễn ra',
            description: examDescription || 'Chưa có mô tả',
            students: allStudents
        };
        exams.push(newExam);
        filteredExams.push(newExam);
    }

    saveExams();
    renderTable(filteredExams, currentPage);
    closeModal();
}

// Xóa kỳ thi
function handleDelete(e) {
    if (e.target.classList.contains('delete-btn')) {
        const row = e.target.closest('tr');
        const examId = row.cells[1].textContent;

        Swal.fire({
            title: "Bạn muốn xóa kỳ thi này?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Xóa",
            cancelButtonText: "Hủy"
        }).then((result) => {
            if (result.isConfirmed) {
                exams = exams.filter(exam => exam.id !== examId);
                filteredExams = filteredExams.filter(exam => exam.id !== examId);
                saveExams();
                renderTable(filteredExams, currentPage);
                Swal.fire({
                    title: "Đã xóa",
                    icon: "success"
                });
            }
        });
    }
}

// Sửa kỳ thi
function handleEdit(e) {
    if (e.target.classList.contains('edit-btn')) {
        const row = e.target.closest('tr');
        const examId = row.cells[1].textContent;
        const exam = exams.find(ex => ex.id === examId);
        if (exam) {
            openModal('edit', exam);
        }
    }
}

// Gắn các sự kiện
addExamBtn.addEventListener('click', () => openModal('add'));
closeBtn.addEventListener('click', closeModal);
cancelBtn.addEventListener('click', closeModal);
submitBtn.addEventListener('click', handleSubmit);
searchInput.addEventListener('input', (e) => searchExams(e.target.value));
prevPageBtn.addEventListener('click', goToPrevPage);
nextPageBtn.addEventListener('click', goToNextPage);
tableBody.addEventListener('click', handleDelete);
tableBody.addEventListener('click', handleEdit);

// Render bảng ban đầu
renderTable(filteredExams, currentPage);