let listCourseOffline = JSON.parse(localStorage.getItem("listCourseOffline")) || [];

let rowClassList = document.querySelector("#row-classList");



function renderCourse(){
    listCourseOffline.slice(0, 5).forEach(element => {

        const row = `
                  <div class="col-md-3 cards-class1">
                      <div class="card course-card-class">
                        <img class="img-class-card" src="../assets/images/img-course-card3.png" class="card-img-top" alt="...">
                        <div class="card-body-class">
                          <div class="course-card__provider">
                            <img class="icon course-card__provider-logo" src="../assets/images/Avatar-1.png" alt="Logo" />
                            <p>${element.center}</p>
                          </div>
                          <h5 class="card-title">${element.description}</h5>
                          <p class="text-muted mb-1">6–8 tháng</p>
                        </div>
                        <div class="card-footer bg-white border-0">
                          <p class="badge bg-light text-danger border">offline</p>
                        </div>
                      </div>
                    </div>
        ` 


        rowClassList.innerHTML += row;
    });


}

renderCourse();