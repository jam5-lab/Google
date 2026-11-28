import {createWorld, createDish3D} from './assets/world.js';

const worldCanvas = document.getElementById('worldCanvas');
const dishModal = document.getElementById('dishModal');
const dishCanvas = document.getElementById('dish3dCanvas');
const toggleExplodeBtn = document.getElementById('btnToggleExplode');
const closeModalBtn = document.getElementById('btnCloseDishModal');
const dishTitleEl = document.getElementById('dishModalTitle');
const dishIngredientsEl = document.getElementById('dishModalIngredients');

let world = null;
let activeDish3D = null;
let mainRafId = 0;

function openDishModal(dish) {
  if (!dishModal || !dishCanvas || !dish) return;

  if (dishTitleEl) dishTitleEl.textContent = dish.nameAr || dish.name || 'تفكيك الطبق 3D';
  if (dishIngredientsEl) {
    const list = dish.ingAr || dish.ingredients || [];
    dishIngredientsEl.innerHTML = list.map(item => `<li>${item}</li>`).join('');
  }

  dishModal.classList.add('open');
  dishModal.style.display = 'flex';

  if (activeDish3D) {
    activeDish3D.dispose();
    activeDish3D = null;
  }

  requestAnimationFrame(() => {
    activeDish3D = createDish3D(dishCanvas, dish);
    if (activeDish3D) {
      activeDish3D.setExplode(1);
      activeDish3D.resize();
    }
    if (toggleExplodeBtn) {
      toggleExplodeBtn.textContent = 'ضم المكونات';
      toggleExplodeBtn.onclick = () => {
        if (!activeDish3D) return;
        const exploded = activeDish3D.toggle();
        toggleExplodeBtn.textContent = exploded ? 'ضم المكونات' : 'تفكيك المكونات';
      };
    }
  });
}

function closeDishModal() {
  if (dishModal) {
    dishModal.classList.remove('open');
    dishModal.style.display = 'none';
  }
  if (activeDish3D) {
    activeDish3D.dispose();
    activeDish3D = null;
  }
}

if (closeModalBtn) {
  closeModalBtn.addEventListener('click', closeDishModal);
}

(async function init() {
  if (!worldCanvas) return;

  world = await createWorld(worldCanvas, {
    onClickDoor: async () => {
      if (!world) return;
      await world.approachDoor();
      await world.openAndEnter();
    },
    onSelectTable: tableIndex => {
      if (!world) return;
      world.sit(tableIndex);
    },
    onClickPlate: slotIndex => {
      // مثال على فتح نافذة التفكيك لأي طبق عند النقر على الطبق ثلاثي الأبعاد
      openDishModal({
        id: 'kabsa-ramen',
        course: 'main',
        nameAr: 'كبسة رامن ساكورا',
        img: 'assets/dishes/kabsa-ramen.jpg',
        ingAr: [
          'مرق دجاج متبل بالهيل واللومي',
          'نودلز رامن طازجة',
          'قطع دجاج محمرة',
          'بيض متبل',
          'بهارات لومي وهيل وقرفة وزعفران',
        ],
      });
    },
  });

  function renderLoop() {
    if (world) world.frame();
    mainRafId = requestAnimationFrame(renderLoop);
  }
  renderLoop();
})();

window.openDishModal = openDishModal;
window.closeDishModal = closeDishModal;
