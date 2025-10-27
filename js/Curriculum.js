document.addEventListener('DOMContentLoaded', function() {

  // Lấy các phần tử DOM
  const mainContent = document.querySelector('.main-content .body');
  const btnAdd = document.querySelector('.btn-add');
  const btnSave = document.querySelector('.btn-save');
  const btnCancel = document.querySelector('.btn-cancel');
  const btnReview = document.querySelector('#btn-review');
  const home = document.querySelector('.list-header p:first-child');

  // Lấy ID từ URL
  const urlParams = new URLSearchParams(window.location.search);
  const courseId = urlParams.get('id');
  if (!courseId) {
    Swal.fire({
      title: 'Lỗi!',
      text: 'Không tìm thấy ID khóa học trong URL.',
      icon: 'error',
      confirmButtonText: 'OK'
    });
    return;
  }

  // Dữ liệu từ localStorage
  let listCourseOnline = JSON.parse(localStorage.getItem('listCourseOnline')) || [];
  let course = listCourseOnline.find(c => c.id === courseId) || { id: courseId, curriculum: [] };
  if (!listCourseOnline.some(c => c.id === courseId)) {
    listCourseOnline.push(course);
    localStorage.setItem('listCourseOnline', JSON.stringify(listCourseOnline));
  }
  if (!course.curriculum) course.curriculum = [];

  // Hàm khởi tạo nội dung mặc định
  function initializeContent(type) {
    if (type === 'video') {
      return { thumbnail: '../assets/images/Thumbnail(elearning).png', title: 'Lesson 1', duration: '06:48:20', size: '570 MB' };
    } else if (type === 'article') {
      return { articles: [] };
    } else if (type === 'attachment') {
      return { files: [] };
    } else if (type === 'quiz') {
      return { time: ' ', pass: '', questions: [] };
    }
    return {};
  }

  // Hàm tạo khối chương trình học
  function createCurriculumBlock(curriculumItem = {}) {
    const blockInfo = document.createElement('div');
    blockInfo.className = 'block-info';

    const blockLeft = document.createElement('div');
    blockLeft.className = 'block-left';
    blockLeft.innerHTML = '<img src="../assets/icons/Vector(elearning).png" alt="" />';

    const blockRight = document.createElement('div');
    blockRight.className = 'block-right';

    const titleInput = document.createElement('input');
    titleInput.type = 'text';
    titleInput.placeholder = 'Nhập tên đầu mục';
    titleInput.value = curriculumItem.title || '';
    const inputInfo = document.createElement('div');
    inputInfo.className = 'input-info';
    inputInfo.innerHTML = '<label>Tên đầu mục</label>';
    inputInfo.appendChild(titleInput);

    const descTextarea = document.createElement('textarea');
    descTextarea.placeholder = 'Nhập mô tả';
    descTextarea.value = curriculumItem.description || '';
    const describe = document.createElement('div');
    describe.className = 'describe';
    describe.innerHTML = '<label>Mô tả</label>';
    describe.appendChild(descTextarea);

    const select = document.createElement('select');
    select.id = 'metho-teaching';
    const options = [
      { value: 'video', text: 'Video bài giảng' },
      { value: 'article', text: 'Đọc bài viết / bài tập về nhà' },
      { value: 'attachment', text: 'Tài liệu đính kèm' },
      { value: 'quiz', text: 'Quizz (trắc nghiệm)' }
    ];
    options.forEach(opt => {
      const option = document.createElement('option');
      option.value = opt.value;
      option.text = opt.text;
      if (opt.value === (curriculumItem.type || 'video')) option.selected = true;
      select.appendChild(option);
    });
    const selectMethod = document.createElement('div');
    selectMethod.id = 'select-metho-teaching';
    selectMethod.innerHTML = '<label for="metho-teaching">Hình thức</label><br />';
    selectMethod.appendChild(select);

    const contentDiv = createContentDiv(curriculumItem.type || 'video', curriculumItem.content || initializeContent(curriculumItem.type || 'video'));
    contentDiv.className = 'content-section';
    contentDiv.dataset.type = curriculumItem.type || 'video';

    const btnDelete = document.createElement('button');
    btnDelete.className = 'btn-delete';
    btnDelete.innerHTML = '<img src="../assets/icons/dustbin(elearning).png" alt="" /> Xóa đầu mục';
    btnDelete.onclick = function() {
      blockInfo.remove();
      updateCurriculumCount();
      saveToLocalStorage();
    };

    blockRight.appendChild(inputInfo);
    blockRight.appendChild(describe);
    blockRight.appendChild(selectMethod);
    blockRight.appendChild(contentDiv);
    blockRight.appendChild(btnDelete);
    blockInfo.appendChild(blockLeft);
    blockInfo.appendChild(blockRight);

    // Xử lý thay đổi hình thức
    select.onchange = function() {
      const newType = select.value;
      const newContent = initializeContent(newType);
      const newContentDiv = createContentDiv(newType, newContent);
      newContentDiv.className = 'content-section';
      newContentDiv.dataset.type = newType;

      // Kiểm tra và thay thế contentDiv
      if (blockRight.contains(contentDiv)) {
        blockRight.replaceChild(newContentDiv, contentDiv);
      } else {
        blockRight.insertBefore(newContentDiv, btnDelete);
      }
      saveToLocalStorage();
    };

    return blockInfo;
  }

  // Hàm tạo nội dung dựa trên loại hình thức
  function createContentDiv(type, content) {
    const contentDiv = document.createElement('div');
    if (type === 'video') {
      contentDiv.id = 'upload-video-leson';
      contentDiv.innerHTML = `
        <div id="images-upload">
          <img src="${content.thumbnail || '../assets/images/Thumbnail(elearning).png'}" alt="" />
        </div>
        <div id="content-images-upload">
          <p style="font-weight: 600; font-size: 16px; line-height: 24px">${content.title || 'Lesson 1'}</p>
          <p style="font-weight: 500; font-size: 14px; line-height: 20px; color: #667085">${content.duration || '06:48:20'} - ${content.size || '570 MB'}</p>
          <div id="btn-edit-upload-video">
            <button class="replace-thumbnail">
              <img src="../assets/icons/picture-icon(elearning).png" alt="" /> Thay thế ảnh bìa
            </button>
            <button class="replace-video">
              <img src="../assets/icons/video-icon(elearning).png" alt="" /> Tải video thay thế
            </button>
          </div>
        </div>
      `;

      contentDiv.querySelector('.replace-thumbnail').onclick = function() {
        const newThumb = prompt('Nhập URL ảnh bìa mới:') || content.thumbnail || '../assets/images/Thumbnail(elearning).png';
        contentDiv.querySelector('#images-upload img').src = newThumb;
        content.thumbnail = newThumb;
        saveToLocalStorage();
      };

      contentDiv.querySelector('.replace-video').onclick = function() {
        const newTitle = prompt('Nhập tiêu đề video mới:') || content.title || 'Lesson 1';
        const newDur = prompt('Nhập thời lượng (VD: 06:48:20):') || content.duration || '06:48:20';
        const newSize = prompt('Nhập dung lượng (VD: 570 MB):') || content.size || '570 MB';
        contentDiv.querySelector('#content-images-upload p:nth-child(1)').textContent = newTitle;
        contentDiv.querySelector('#content-images-upload p:nth-child(2)').textContent = `${newDur} - ${newSize}`;
        content.title = newTitle;
        content.duration = newDur;
        content.size = newSize;
        saveToLocalStorage();
      };
    } else if (type === 'article') {
      contentDiv.id = 'upload-home-work';
      const accordion = document.createElement('div');
      accordion.id = 'accordion';
      accordion.innerHTML = `
        <div id="accordion-textLeft">Danh sách bài viết</div>
        <div id="accordion-textRight">Ẩn <img src="../assets/icons/icon_hide(elearning).png" alt="" /></div>
      `;

      const articleList = document.createElement('div');
      articleList.className = 'article-list';
      (content.articles || []).forEach((article, index) => {
        const articleDiv = document.createElement('div');
        articleDiv.id = 'List-articles';
        articleDiv.innerHTML = `
          <div class="container-list-articles">
            <div class="block-left-list"><img src="../assets/icons/Vector(elearning).png" alt="" /></div>
            <div id="title-articles">
              <div id="articles">${article.title || `Bài ${index + 1}`}</div>
              <div class="delete-ex">
                <img class="icon-trash" src="../assets/icons/trash-icon.png" alt=""> Xóa bài
              </div>
              <div id="articles-textRight"><img src="../assets/icons/icon_hide(elearning).png" alt="" /></div>
            </div>
          </div>
          <div id="content-list-articles"><textarea>${article.content || ''}</textarea></div>
        `;
        articleList.appendChild(articleDiv);
        articleDiv.querySelector('.delete-ex').onclick = function() {
          articleDiv.remove();
          content.articles.splice(index, 1);
          saveToLocalStorage();
        };
      });

      const addArticleDiv = document.createElement('div');
      addArticleDiv.id = 'List-articles';
      addArticleDiv.innerHTML = `
        <div class="container-list-articles">
          <div id="add-articles">
            <button class="add-article-btn">
              <img src="../assets/icons/add_gray(elearning).png" alt="" /> Thêm bài
            </button>
          </div>
        </div>
      `;
      articleList.appendChild(addArticleDiv);

      contentDiv.appendChild(accordion);
      contentDiv.appendChild(articleList);

      addArticleDiv.querySelector('.add-article-btn').onclick = function() {
        const newArticle = { title: `Bài ${content.articles.length + 1}`, content: '' };
        content.articles.push(newArticle);
        const newArticleDiv = document.createElement('div');
        newArticleDiv.id = 'List-articles';
        newArticleDiv.innerHTML = `
          <div class="container-list-articles">
            <div class="block-left-list"><img src="../assets/icons/Vector(elearning).png" alt="" /></div>
            <div id="title-articles">
              <div id="articles">${newArticle.title}</div>
              <div class="delete-ex">
                <img class="icon-trash" src="../assets/icons/trash-icon.png" alt=""> Xóa bài
              </div>
              <div id="articles-textRight"><img src="../assets/icons/icon_hide(elearning).png" alt="" /></div>
            </div>
          </div>
          <div id="content-list-articles"><textarea></textarea></div>
        `;
        articleList.insertBefore(newArticleDiv, addArticleDiv);
        newArticleDiv.querySelector('.delete-ex').onclick = function() {
          newArticleDiv.remove();
          const index = content.articles.findIndex(a => a.title === newArticle.title);
          if (index !== -1) content.articles.splice(index, 1);
          saveToLocalStorage();
        };
        saveToLocalStorage();
      };
    } else if (type === 'attachment') {
      contentDiv.id = 'container-Upload-file-lesson';
      contentDiv.innerHTML = `
        <div id="select-metho-teaching">
          <label for="metho-teaching">Hình thức</label><br />
          <select id="metho-teaching" disabled>
            <option value="attachment" selected>Tài liệu đính kèm</option>
          </select>
        </div>
        <div id="Upload-file-lesson"></div>
      `;

      const fileList = contentDiv.querySelector('#Upload-file-lesson');
      (content.files || []).forEach((file, index) => {
        const fileDiv = document.createElement('div');
        fileDiv.id = 'file-lesson';
        fileDiv.innerHTML = `
          <div id="icon-file">
            <img src="../assets/icons/Featured icon(elearning).png" alt="" />
            <button class="delete-file">
              <img style="width: 20px; height: 20px" src="../assets/icons/dustbin(elearning).png" alt="" />
            </button>
          </div>
          <div id="name-pdf">${file.name || `Tài liệu ${index + 1}.PDF`}</div>
          <div id="size-pdf">${file.size || '570 MB'}</div>
        `;
        fileList.appendChild(fileDiv);
        fileDiv.querySelector('.delete-file').onclick = function() {
          fileDiv.remove();
          content.files.splice(index, 1);
          saveToLocalStorage();
        };
      });

      const addFileDiv = document.createElement('div');
      addFileDiv.id = 'file-lesson';
      addFileDiv.innerHTML = `
        <img src="../assets/icons/icloud(elearning).png" alt="" />
        <div id="text-1">Tải thêm tệp</div>
        <div id="text-2">Yêu cầu các định dạng PDF (max. 200MB)</div>
        <button class="add-file-btn">
          <img src="../assets/icons/add_gray(elearning).png" alt="" /> Thêm tệp
        </button>
      `;
      fileList.appendChild(addFileDiv);

      addFileDiv.querySelector('.add-file-btn').onclick = function() {
        const newFile = { name: `Tài liệu ${content.files.length + 1}.PDF`, size: '570 MB' };
        content.files.push(newFile);
        const newFileDiv = document.createElement('div');
        newFileDiv.id = 'file-lesson';
        newFileDiv.innerHTML = `
          <div id="icon-file">
            <img src="../assets/icons/Featured icon(elearning).png" alt="" />
            <button class="delete-file">
              <img style="width: 20px; height: 20px" src="../assets/icons/dustbin(elearning).png" alt="" />
            </button>
          </div>
          <div id="name-pdf">${newFile.name}</div>
          <div id="size-pdf">${newFile.size}</div>
        `;
        fileList.insertBefore(newFileDiv, addFileDiv);
        newFileDiv.querySelector('.delete-file').onclick = function() {
          newFileDiv.remove();
          const index = content.files.findIndex(f => f.name === newFile.name);
          if (index !== -1) content.files.splice(index, 1);
          saveToLocalStorage();
        };
        saveToLocalStorage();
      };
    } else if (type === 'quiz') {
      contentDiv.id = 'container-quizz';
      contentDiv.innerHTML = `
        <div id="select-metho-teaching">
          <label for="metho-teaching">Hình thức</label><br />
          <select id="metho-teaching" disabled>
            <option value="quiz" selected>Quizz (trắc nghiệm)</option>
          </select>
        </div>
        <div id="setting-quizz">
          <div>
            <label for="setting-quizz-time">Thời gian làm bài (phút)</label><br />
            <input id="setting-quizz-time" value="${content.time || ' '}" type="text" />
          </div>
          <div>
            <label for="setting-quizz-pass">Điều kiện qua bài (% số câu trả lời đúng)</label><br />
            <input id="setting-quizz-pass" value="${content.pass || ''}" type="text" />
          </div>
        </div>
        <div id="upload-home-work">
          <div id="accordion">
            <div id="accordion-textLeft">Danh sách câu hỏi</div>
            <div id="accordion-textRight">Ẩn <img src="../assets/icons/icon_hide(elearning).png" alt="" /></div>
          </div>
        </div>
      `;

      const questionList = document.createElement('div');
      questionList.className = 'question-list';
      (content.questions || []).forEach((question, qIndex) => {
        const qDiv = document.createElement('div');
        qDiv.id = 'List-articles';
        qDiv.innerHTML = `
          <div class="container-list-articles">
            <div class="block-left-list"><img src="../assets/icons/Vector(elearning).png" alt="" /></div>
            <div id="title-articles">
              <div id="articles">Câu ${qIndex + 1}</div>
              <div class="delete-question">
                <img class="icon-trash" src="../assets/icons/trash-icon.png" alt=""> Xóa câu hỏi
              </div>
              <div id="articles-textRight"><img src="../assets/icons/icon_hide(elearning).png" alt="" /></div>
            </div>
          </div>
          <div id="content-list-articles"><textarea placeholder="Nhập câu hỏi">${question.question || ''}</textarea></div>
          <div id="content-list-Answer">
            Đáp án
            <div id="answer-button-container">
              <button class="add-wrong-answer">
                <img src="../assets/icons/wrong(elearning).png" alt="" /> Thêm đáp án sai
              </button>
              <button class="add-correct-answer">
                <img src="../assets/icons/correct(elearning).png" alt="" /> Thêm đáp án đúng
              </button>
            </div>
          </div>
        `;
        const answersDiv = document.createElement('div');
        answersDiv.className = 'answers-list';
        (question.answers || []).forEach((answer, aIndex) => {
          const aDiv = document.createElement('div');
          aDiv.id = 'container-Answer';
          aDiv.innerHTML = `
            <button class="move-answer"><img src="../assets/icons/Vector(elearning).png" alt="" /></button>
            <div id="${answer.correct ? 'Answer-correct' : 'Answer'}">${String.fromCharCode(65 + aIndex)}</div>
            <input class="answer-text" type="text" value="${answer.text || ''}" placeholder="Nhập nội dung đáp án" />
            <button class="delete-answer">
              <img src="../assets/icons/delete-answer(elearning).png" alt="" />
            </button>
          `;
          answersDiv.appendChild(aDiv);
          aDiv.querySelector('.delete-answer').onclick = function() {
            aDiv.remove();
            question.answers.splice(aIndex, 1);
            saveToLocalStorage();
          };
          aDiv.querySelector('.answer-text').oninput = function(e) {
            question.answers[aIndex].text = e.target.value;
            saveToLocalStorage();
          };
        });
        qDiv.querySelector('#content-list-Answer').appendChild(answersDiv);
        questionList.appendChild(qDiv);

        qDiv.querySelector('.delete-question').onclick = function() {
          qDiv.remove();
          content.questions.splice(qIndex, 1);
          saveToLocalStorage();
        };

        qDiv.querySelector('.add-wrong-answer').onclick = function() {
          const newAnswer = { text: '', correct: false };
          question.answers.push(newAnswer);
          const newADiv = document.createElement('div');
          newADiv.id = 'container-Answer';
          newADiv.innerHTML = `
            <button class="move-answer"><img src="../assets/icons/Vector(elearning).png" alt="" /></button>
            <div id="Answer">${String.fromCharCode(65 + question.answers.length - 1)}</div>
            <input class="answer-text" type="text" placeholder="Nhập nội dung đáp án" />
            <button class="delete-answer">
              <img src="../assets/icons/delete-answer(elearning).png" alt="" />
            </button>
          `;
          answersDiv.appendChild(newADiv);
          newADiv.querySelector('.delete-answer').onclick = function() {
            newADiv.remove();
            const index = question.answers.findIndex(a => a === newAnswer);
            if (index !== -1) question.answers.splice(index, 1);
            saveToLocalStorage();
          };
          newADiv.querySelector('.answer-text').oninput = function(e) {
            newAnswer.text = e.target.value;
            saveToLocalStorage();
          };
          saveToLocalStorage();
        };

        qDiv.querySelector('.add-correct-answer').onclick = function() {
          const newAnswer = { text: '', correct: true };
          question.answers.push(newAnswer);
          const newADiv = document.createElement('div');
          newADiv.id = 'container-Answer';
          newADiv.innerHTML = `
            <button class="move-answer"><img src="../assets/icons/Vector(elearning).png" alt="" /></button>
            <div id="Answer-correct">${String.fromCharCode(65 + question.answers.length - 1)}</div>
            <input class="answer-text" type="text" placeholder="Nhập nội dung đáp án" />
            <button class="delete-answer">
              <img src="../assets/icons/delete-answer(elearning).png" alt="" />
            </button>
          `;
          answersDiv.appendChild(newADiv);
          newADiv.querySelector('.delete-answer').onclick = function() {
            newADiv.remove();
            const index = question.answers.findIndex(a => a === newAnswer);
            if (index !== -1) question.answers.splice(index, 1);
            saveToLocalStorage();
          };
          newADiv.querySelector('.answer-text').oninput = function(e) {
            newAnswer.text = e.target.value;
            saveToLocalStorage();
          };
          saveToLocalStorage();
        };

        qDiv.querySelector('textarea').oninput = function(e) {
          question.question = e.target.value;
          saveToLocalStorage();
        };
      });

      const addQuestionDiv = document.createElement('div');
      addQuestionDiv.id = 'List-articles';
      addQuestionDiv.innerHTML = `
        <div class="container-list-articles">
          <div id="add-articles">
            <button class="add-question-btn">
              <img src="../assets/icons/add_gray(elearning).png" alt="" /> Thêm câu hỏi
            </button>
          </div>
        </div>
      `;
      questionList.appendChild(addQuestionDiv);

      contentDiv.querySelector('#upload-home-work').appendChild(questionList);

      addQuestionDiv.querySelector('.add-question-btn').onclick = function() {
        const newQuestion = { question: '', answers: [] };
        content.questions.push(newQuestion);
        const newQDiv = document.createElement('div');
        newQDiv.id = 'List-articles';
        newQDiv.innerHTML = `
          <div class="container-list-articles">
            <div class="block-left-list"><img src="../assets/icons/Vector(elearning).png" alt="" /></div>
            <div id="title-articles">
              <div id="articles">Câu ${content.questions.length}</div>
              <div class="delete-question">
                <img class="icon-trash" src="../assets/icons/trash-icon.png" alt=""> Xóa câu hỏi
              </div>
              <div id="articles-textRight"><img src="../assets/icons/icon_hide(elearning).png" alt="" /></div>
            </div>
          </div>
          <div id="content-list-articles"><textarea placeholder="Nhập câu hỏi"></textarea></div>
          <div id="content-list-Answer">
            Đáp án
            <div id="answer-button-container">
              <button class="add-wrong-answer">
                <img src="../assets/icons/wrong(elearning).png" alt="" /> Thêm đáp án sai
              </button>
              <button class="add-correct-answer">
                <img src="../assets/icons/correct(elearning).png" alt="" /> Thêm đáp án đúng
              </button>
            </div>
          </div>
        `;
        const newAnswersDiv = document.createElement('div');
        newAnswersDiv.className = 'answers-list';
        newQDiv.querySelector('#content-list-Answer').appendChild(newAnswersDiv);
        questionList.insertBefore(newQDiv, addQuestionDiv);

        newQDiv.querySelector('.delete-question').onclick = function() {
          newQDiv.remove();
          const index = content.questions.findIndex(q => q === newQuestion);
          if (index !== -1) content.questions.splice(index, 1);
          saveToLocalStorage();
        };

        newQDiv.querySelector('.add-wrong-answer').onclick = function() {
          const newAnswer = { text: '', correct: false };
          newQuestion.answers.push(newAnswer);
          const newADiv = document.createElement('div');
          newADiv.id = 'container-Answer';
          newADiv.innerHTML = `
            <button class="move-answer"><img src="../assets/icons/Vector(elearning).png" alt="" /></button>
            <div id="Answer">${String.fromCharCode(65 + newQuestion.answers.length - 1)}</div>
            <input class="answer-text" type="text" placeholder="Nhập nội dung đáp án" />
            <button class="delete-answer">
              <img src="../assets/icons/delete-answer(elearning).png" alt="" />
            </button>
          `;
          newAnswersDiv.appendChild(newADiv);
          newADiv.querySelector('.delete-answer').onclick = function() {
            newADiv.remove();
            const index = newQuestion.answers.findIndex(a => a === newAnswer);
            if (index !== -1) newQuestion.answers.splice(index, 1);
            saveToLocalStorage();
          };
          newADiv.querySelector('.answer-text').oninput = function(e) {
            newAnswer.text = e.target.value;
            saveToLocalStorage();
          };
          saveToLocalStorage();
        };

        newQDiv.querySelector('.add-correct-answer').onclick = function() {
          const newAnswer = { text: '', correct: true };
          newQuestion.answers.push(newAnswer);
          const newADiv = document.createElement('div');
          newADiv.id = 'container-Answer';
          newADiv.innerHTML = `
            <button class="move-answer"><img src="../assets/icons/Vector(elearning).png" alt="" /></button>
            <div id="Answer-correct">${String.fromCharCode(65 + newQuestion.answers.length - 1)}</div>
            <input class="answer-text" type="text" placeholder="Nhập nội dung đáp án" />
            <button class="delete-answer">
              <img src="../assets/icons/delete-answer(elearning).png" alt="" />
            </button>
          `;
          newAnswersDiv.appendChild(newADiv);
          newADiv.querySelector('.delete-answer').onclick = function() {
            newADiv.remove();
            const index = newQuestion.answers.findIndex(a => a === newAnswer);
            if (index !== -1) newQuestion.answers.splice(index, 1);
            saveToLocalStorage();
          };
          newADiv.querySelector('.answer-text').oninput = function(e) {
            newAnswer.text = e.target.value;
            saveToLocalStorage();
          };
          saveToLocalStorage();
        };

        newQDiv.querySelector('textarea').oninput = function(e) {
          newQuestion.question = e.target.value;
          saveToLocalStorage();
        };
        saveToLocalStorage();
      };

      contentDiv.querySelector('#setting-quizz-time').oninput = function(e) {
        content.time = e.target.value;
        saveToLocalStorage();
      };
      contentDiv.querySelector('#setting-quizz-pass').oninput = function(e) {
        content.pass = e.target.value;
        saveToLocalStorage();
      };
    }
    return contentDiv;
  }

  // Hàm cập nhật số lượng chương trình học
  function updateCurriculumCount() {
    const count = mainContent.querySelectorAll('.block-info').length;
    document.querySelector('.number-programme').textContent = count;
    document.querySelector('.block-link-input div').textContent = count;
  }

  // Hàm lưu dữ liệu vào localStorage
  function saveToLocalStorage() {
    const curriculumBlocks = mainContent.querySelectorAll('.block-info');
    const updatedCurriculum = [];
    curriculumBlocks.forEach(block => {
      const title = block.querySelector('.input-info input').value;
      const description = block.querySelector('.describe textarea').value;
      const type = block.querySelector('#metho-teaching').value;
      const contentDiv = block.querySelector('.content-section');
      let content = {};

      if (type === 'video') {
        content = {
          thumbnail: contentDiv.querySelector('#images-upload img').src,
          title: contentDiv.querySelector('#content-images-upload p:nth-child(1)').textContent,
          duration: contentDiv.querySelector('#content-images-upload p:nth-child(2)').textContent.split(' - ')[0],
          size: contentDiv.querySelector('#content-images-upload p:nth-child(2)').textContent.split(' - ')[1]
        };
      } else if (type === 'article') {
        const articles = [];
        const articleDivs = contentDiv.querySelectorAll('#List-articles');
        articleDivs.forEach(div => {
          if (div.querySelector('.delete-ex')) {
            const articleTitle = div.querySelector('#articles').textContent;
            const articleContent = div.querySelector('textarea')?.value || '';
            articles.push({ title: articleTitle, content: articleContent });
          }
        });
        content = { articles };
      } else if (type === 'attachment') {
        const files = [];
        const fileDivs = contentDiv.querySelectorAll('#file-lesson');
        fileDivs.forEach(div => {
          if (div.querySelector('.delete-file')) {
            const name = div.querySelector('#name-pdf').textContent;
            const size = div.querySelector('#size-pdf').textContent;
            files.push({ name, size });
          }
        });
        content = { files };
      } else if (type === 'quiz') {
        const time = contentDiv.querySelector('#setting-quizz-time').value;
        const pass = contentDiv.querySelector('#setting-quizz-pass').value;
        const questions = [];
        const questionDivs = contentDiv.querySelectorAll('#List-articles');
        questionDivs.forEach(div => {
          if (div.querySelector('.delete-question')) {
            const questionText = div.querySelector('textarea').value || '';
            const answers = [];
            const answerDivs = div.querySelectorAll('#container-Answer');
            answerDivs.forEach(aDiv => {
              const text = aDiv.querySelector('.answer-text')?.value || '';
              const correct = !!aDiv.querySelector('#Answer-correct');
              answers.push({ text, correct });
            });
            questions.push({ question: questionText, answers });
          }
        });
        content = { time, pass, questions };
      }

      if (title || description || Object.keys(content).length > 0) {
        updatedCurriculum.push({ title, description, type, content });
      }
    });

    course.curriculum = updatedCurriculum;
    const courseIndex = listCourseOnline.findIndex(c => c.id === courseId);
    if (courseIndex !== -1) listCourseOnline[courseIndex] = course;
    else listCourseOnline.push(course);
    localStorage.setItem('listCourseOnline', JSON.stringify(listCourseOnline));
  }

  // Hàm render danh sách chương trình học
  function renderCurriculum() {
    mainContent.innerHTML = '';
    course.curriculum.forEach(item => {
      const block = createCurriculumBlock(item);
      mainContent.appendChild(block);
    });
    if (course.curriculum.length === 0) {
      mainContent.appendChild(createCurriculumBlock());
    }
    updateCurriculumCount();
  }

  // Gán href cho các liên kết
  const links = document.querySelectorAll('.sidebar a, .block-link a');
  links.forEach(link => {
    const href = link.getAttribute('href');
    if (href) link.setAttribute('href', href + '?id=' + courseId);
  });

  // Sự kiện thêm đầu mục
  btnAdd.onclick = function() {
    const newBlock = createCurriculumBlock();
    mainContent.appendChild(newBlock);
    updateCurriculumCount();
    saveToLocalStorage();
  };

  // Sự kiện hủy
  btnCancel.onclick = function() {
    window.location.href = '../pages/course_details.html?id=' + courseId;
  };

  // Sự kiện xem giao diện
  btnReview.onclick = function() {
    window.location.href = '../pages/detail-online-course.html?id=' + courseId;
  };

  // Sự kiện quay về
  home.onclick = function() {
    window.location.href = '../pages/course_details.html?id=' + courseId;
  };

  // Sự kiện lưu
  btnSave.onclick = function() {
    saveToLocalStorage();
    Swal.fire({
      title: 'Thành công!',
      text: 'Cập nhật chương trình học thành công!',
      icon: 'success',
      confirmButtonText: 'OK'
    }).then((result) => {
      if (result.isConfirmed) {
        window.location.href = '../pages/course_details.html?id=' + courseId;
      }
    });
  };

  // Render ban đầu
  renderCurriculum();
});