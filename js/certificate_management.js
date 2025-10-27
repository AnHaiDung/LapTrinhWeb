let nameUser = document.querySelector("#name-user-login");
let emailUser = document.querySelector("#email-user-login");
let imgUser = document.querySelector("#img-user-login");
let userLogin = JSON.parse(localStorage.getItem("userLogin")) || {};
nameUser.textContent = userLogin.fullname;
emailUser.textContent = userLogin.email;
imgUser.src = userLogin.imgUser || "../assets/images/avatar-login.png";
// Handle logout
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

// Certificate Management Logic
const modal = document.querySelector('.modal-admin-exam');
const addCertificateBtn = document.querySelector('.btn-add-account');
const closeBtn = document.querySelector('.close-btn');
const cancelBtn = document.querySelector('.cancel-btn');
const submitBtn = document.querySelector('.submit-btn');
const modalTitle = document.querySelector('.modal-title');
const searchInput = document.querySelector('.search-user .iput-search');
const prevPageBtn = document.querySelector('.page-btn.prev');
const nextPageBtn = document.querySelector('.page-btn.next');
const pageInfo = document.querySelector('.page-info');
const tableBody = document.querySelector('.user-table tbody');

// Khởi tạo danh sách chứng chỉ từ localStorage hoặc mảng rỗng
let certificates = JSON.parse(localStorage.getItem('certificates')) || [];
let filteredCertificates = [...certificates];
let currentPage = 1;
const itemsPerPage = 5;
let isEditing = false;
let editingCertificateId = null;

// Lưu danh sách chứng chỉ vào localStorage
function saveCertificates() {
    localStorage.setItem('certificates', JSON.stringify(certificates));
}

// Xử lý Modal
function openModal(mode = 'add', certificate = null) {
    isEditing = mode === 'edit';
    modalTitle.textContent = isEditing ? 'Sửa chứng chỉ' : 'Thêm chứng chỉ';
    submitBtn.textContent = isEditing ? 'Cập nhật' : 'Tạo chứng chỉ';

    if (isEditing && certificate) {
        editingCertificateId = certificate.id;
        document.getElementById('exam-name').value = certificate.name;
        const [day, month, year] = certificate.date.split('/');
        document.getElementById('exam-date').value = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        document.getElementById('exam-description').value = certificate.description;
    } else {
        clearForm();
        editingCertificateId = null;
    }

    modal.style.display = 'block';
}

function closeModal() {
    modal.style.display = 'none';
    clearForm();
    isEditing = false;
    editingCertificateId = null;
}

function clearForm() {
    document.getElementById('exam-name').value = '';
    document.getElementById('exam-date').value = '';
    document.getElementById('exam-description').value = '';
}

// Render bảng dữ liệu
function renderTable(data, page) {
    tableBody.innerHTML = '';
    if (data.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = `<td colspan="4" style="text-align: center;">Chưa có chứng chỉ nào</td>`;
        tableBody.appendChild(row);
        return;
    }

    const start = (page - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const paginatedData = data.slice(start, end);

    paginatedData.forEach(certificate => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="checkbox" /></td>
            <td>${certificate.id}</td>
            <td>${certificate.name}</td>
            <td class="actions">
                <img src="../assets/icons/trash-icon.png" alt="Xoá" title="Xoá" class="delete-btn">
                <img src="../assets/icons/edit-icon.png" alt="Sửa" title="Sửa" class="edit-btn">
            </td>
        `;
        tableBody.appendChild(row);
    });

    updatePagination(data.length);
}

// Cập nhật phân trang
function updatePagination(totalItems) {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    pageInfo.textContent = `Trang ${currentPage} trong ${totalPages}`;
    prevPageBtn.disabled = currentPage === 1;
    nextPageBtn.disabled = currentPage === totalPages || totalItems === 0;
}

// Chuyển đến trang tiếp theo
function goToNextPage() {
    if (currentPage < Math.ceil(filteredCertificates.length / itemsPerPage)) {
        currentPage++;
        renderTable(filteredCertificates, currentPage);
    }
}

// Chuyển đến trang trước
function goToPrevPage() {
    if (currentPage > 1) {
        currentPage--;
        renderTable(filteredCertificates, currentPage);
    }
}

// Tìm kiếm chứng chỉ
function searchCertificates(keyword) {
    keyword = keyword.trim().toLowerCase();
    if (!keyword) {
        filteredCertificates = [...certificates];
    } else {
        filteredCertificates = certificates.filter(certificate =>
            certificate.name.toLowerCase().includes(keyword)
        );
    }
    currentPage = 1;
    renderTable(filteredCertificates, currentPage);
}

// Gửi thông tin chứng chỉ
function handleSubmit(e) {
    e.preventDefault();

    const certificateName = document.getElementById('exam-name').value;
    const certificateDate = document.getElementById('exam-date').value;
    const certificateDescription = document.getElementById('exam-description').value;

    if (!certificateName || !certificateDate) {
        alert('Vui lòng điền đầy đủ thông tin bắt buộc! (Tên chứng chỉ và ngày cấp)');
        return;
    }

    if (isEditing) {
        const certificate = certificates.find(cert => cert.id === editingCertificateId);
        if (certificate) {
            certificate.name = certificateName;
            certificate.date = new Date(certificateDate).toLocaleDateString('vi-VN');
            certificate.description = certificateDescription || 'Chưa có mô tả';
            filteredCertificates = filteredCertificates.map(cert => (cert.id === editingCertificateId ? certificate : cert));
        }
    } else {
        const newCertificate = {
            id: `TK${Math.floor(100000 + Math.random() * 900000)}`,
            name: certificateName,
            date: new Date(certificateDate).toLocaleDateString('vi-VN'),
            description: certificateDescription || 'Chưa có mô tả'
        };
        certificates.push(newCertificate);
        filteredCertificates.push(newCertificate);
    }

    saveCertificates();
    renderTable(filteredCertificates, currentPage);
    closeModal();
}

// Xóa chứng chỉ
function handleDelete(e) {
    if (e.target.classList.contains('delete-btn')) {
        const row = e.target.closest('tr');
        const certificateId = row.cells[1].textContent;

        Swal.fire({
            title: "Bạn muốn xóa chứng chỉ này?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Xóa",
            cancelButtonText: "Hủy"
        }).then((result) => {
            if (result.isConfirmed) {
                certificates = certificates.filter(certificate => certificate.id !== certificateId);
                filteredCertificates = filteredCertificates.filter(certificate => certificate.id !== certificateId);
                saveCertificates();
                renderTable(filteredCertificates, currentPage);
                Swal.fire({
                    title: "Đã xóa",
                    icon: "success"
                });
            }
        });
    }
}

// Sửa chứng chỉ
function handleEdit(e) {
    if (e.target.classList.contains('edit-btn')) {
        const row = e.target.closest('tr');
        const certificateId = row.cells[1].textContent;
        const certificate = certificates.find(cert => cert.id === certificateId);
        if (certificate) {
            openModal('edit', certificate);
        }
    }
}

// Gắn các sự kiện
addCertificateBtn.addEventListener('click', () => openModal('add'));
closeBtn.addEventListener('click', closeModal);
cancelBtn.addEventListener('click', closeModal);
submitBtn.addEventListener('click', handleSubmit);
searchInput.addEventListener('input', (e) => searchCertificates(e.target.value));
prevPageBtn.addEventListener('click', goToPrevPage);
nextPageBtn.addEventListener('click', goToNextPage);
tableBody.addEventListener('click', handleDelete);
tableBody.addEventListener('click', handleEdit);

// Render bảng ban đầu
renderTable(filteredCertificates, currentPage);