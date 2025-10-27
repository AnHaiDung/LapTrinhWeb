let btnOut = document.querySelector("#btnOut-detail");

btnOut.addEventListener("click", function(){
    window.location.href = "Update_course_information.html";
})
document.addEventListener('DOMContentLoaded', function() {
  // Lấy ID từ URL
  const urlParams = new URLSearchParams(window.location.search);
  const courseId = urlParams.get('id');
  if (!courseId) {
    alert('Không tìm thấy ID khóa học trong URL.');
    return;
  }

  // Lấy dữ liệu từ localStorage với key 'listCourseOnline'
  const courses = JSON.parse(localStorage.getItem('listCourseOnline')) || [];
  const course = courses.find(c => c.id === courseId);
  if (!course) {
    alert('Không tìm thấy khóa học với ID này.');
    return;
  }

  // Cập nhật thông tin khóa học
  const courseInfo = document.querySelector('.course-info');
  courseInfo.querySelector('h2').textContent = course.courseName || 'Khóa học không có tên';
  courseInfo.querySelector('p').textContent = course.description || 'Không có mô tả';
  const stats = courseInfo.querySelector('.course-stats');
  stats.children[0].innerHTML = '<span class="highlight">4.5</span><br><small>1,123 đánh giá</small>'; // Dữ liệu tĩnh vì không có trong localStorage
  stats.children[1].innerHTML = `<span class="highlight">${course.students?.length || 0}</span><br><small>Sinh viên</small>`;
  stats.children[2].innerHTML = `<span class="highlight">${course.hoursLearning || '0'} giờ</span><br><small>Tổng thời lượng</small>`;

  // Cập nhật mục tiêu học tập (What you'll learn)
  const learnSection = document.querySelector('.learn-list');
  learnSection.innerHTML = ''; // Xóa dữ liệu tĩnh
  const learnItems = course.skills || ['Không có mục tiêu học tập cụ thể'];
  learnItems.forEach(item => {
    const div = document.createElement('div');
    div.className = 'item';
    div.innerHTML = `✔️ ${item}`;
    learnSection.appendChild(div);
  });

  // Cập nhật danh sách bài học
  const lessonContainer = document.querySelector('.body-right-detail');
  lessonContainer.innerHTML = ''; // Xóa dữ liệu tĩnh
  if (course.curriculum && course.curriculum.length > 0) {
    course.curriculum.forEach(item => {
      const lessonCard = document.createElement('div');
      lessonCard.className = 'lesson-card';
      
      let lessonTitle = item.title || 'Bài học không có tiêu đề';
      let duration = '4min'; // Mặc định nếu không có thời lượng
      let iconSrc = '../assets/icons/icon-youtobe.png'; // Mặc định cho video

      if (item.type === 'video') {
        duration = item.content.duration || '4min';
      } else if (item.type === 'article') {
        iconSrc = '../assets/icons/document-icon.png'; // Biểu tượng cho bài viết
      } else if (item.type === 'attachment') {
        iconSrc = '../assets/icons/attachment-icon.png'; // Biểu tượng cho tài liệu
      } else if (item.type === 'quiz') {
        iconSrc = '../assets/icons/quiz-icon.png'; // Biểu tượng cho quiz
        duration = item.content.time || '4min';
      }

      lessonCard.innerHTML = `
        <div class="lesson-header">
          <div class="lesson-title">
            <img class="icon" src="../assets/icons/play-circle.png" alt="">
            <strong>${lessonTitle}</strong>
          </div>
          <img class="menu-icon icon" src="../assets/icons/DotsThreeVertical.png">
        </div>
        <div class="lesson-footer">
          <img class="icon-youtobe" src="${iconSrc}" alt="">
          <span class="time-text">${duration}</span>
        </div>
      `;
      lessonContainer.appendChild(lessonCard);
    });
  } else {
    const noLesson = document.createElement('div');
    noLesson.className = 'lesson-card';
    noLesson.innerHTML = '<p>Khóa học chưa có bài học.</p>';
    lessonContainer.appendChild(noLesson);
  }

  // Sự kiện thoát
  const btnOut = document.querySelector('.btnOut-detail');
  btnOut.onclick = function() {
    window.location.href = `Curriculum.html?id=${courseId}`;
  };
});