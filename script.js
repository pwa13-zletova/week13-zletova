const dict = {
  kk: {
    title: 'Шығындар есебі',
    btn: 'RU',
    total: 'Жалпы сомасы:',
    limitLabel: 'Шығын лимиті (₸):',
    limitPh: 'Мысалы, 10000',
    saveLimit: 'Сақтау',
    noLimit: 'Лимит орнатылмаған',
    remText: (rem) => `Лимит қалдығы: ${rem.toLocaleString()} ₸`,
    overText: (over) => `Лимиттен асты: +${over.toLocaleString()} ₸`,
    warnText: (over) => `Назар аударыңыз: белгіленген лимиттен ${over.toLocaleString()} ₸ асып кетті!`,
    namePh: 'Шығын атауы (мысалы, Такси)',
    amountPh: 'Сомасы (₸)',
    add: 'Қосу',
    err: 'Дұрыс атау мен оң соманы енгізіңіз!',
    cats: { transport: 'Көлік', office: 'Кеңсе', meals: 'Тамақтану', other: 'Басқа' }
  },
  ru: {
    title: 'Учёт расходов',
    btn: 'KK',
    total: 'Общая сумма:',
    limitLabel: 'Лимит расходов (₸):',
    limitPh: 'Например, 10000',
    saveLimit: 'Сохранить',
    noLimit: 'Лимит не задан',
    remText: (rem) => `Остаток лимита: ${rem.toLocaleString()} ₸`,
    overText: (over) => `Превышение лимита: +${over.toLocaleString()} ₸`,
    warnText: (over) => `Внимание: расход превысил заданный лимит на ${over.toLocaleString()} ₸!`,
    namePh: 'Название расхода (напр. Такси)',
    amountPh: 'Сумма (₸)',
    add: 'Добавить',
    err: 'Введите корректное название и положительную сумму!',
    cats: { transport: 'Транспорт', office: 'Канцелярия', meals: 'Питание', other: 'Прочее' }
  }
};

let lang = 'kk';
let expenses = JSON.parse(localStorage.getItem('audit_expenses') || '[]');
let budgetLimit = parseFloat(localStorage.getItem('audit_budget_limit') || '0') || 0;

const elTitle = document.getElementById('title');
const elLangBtn = document.getElementById('langBtn');
const elTotalCard = document.getElementById('totalCard');
const elTotalLabel = document.getElementById('totalLabel');
const elTotalAmount = document.getElementById('totalAmount');
const elBudgetStatus = document.getElementById('budgetStatus');
const elLimitLabel = document.getElementById('limitLabel');
const elLimitInput = document.getElementById('limitInput');
const elSaveLimitBtn = document.getElementById('saveLimitBtn');
const elWarningBanner = document.getElementById('warningBanner');
const elName = document.getElementById('nameInput');
const elCat = document.getElementById('categoryInput');
const elAmount = document.getElementById('amountInput');
const elAddBtn = document.getElementById('addBtn');
const elErr = document.getElementById('errorMsg');
const elList = document.getElementById('expenseList');

if (budgetLimit > 0) {
  elLimitInput.value = String(budgetLimit);
}

function updateBudgetUI(currentSum) {
  const t = dict[lang];
  if (budgetLimit > 0) {
    const diff = budgetLimit - currentSum;
    if (diff < 0) {
      const over = Math.abs(diff);
      elTotalCard.classList.add('over-limit');
      elBudgetStatus.textContent = t.overText(over);
      elWarningBanner.textContent = t.warnText(over);
      elWarningBanner.style.display = 'block';
    } else {
      elTotalCard.classList.remove('over-limit');
      elBudgetStatus.textContent = t.remText(diff);
      elWarningBanner.style.display = 'none';
    }
  } else {
    elTotalCard.classList.remove('over-limit');
    elBudgetStatus.textContent = t.noLimit;
    elWarningBanner.style.display = 'none';
  }
}

function updateTexts() {
  const t = dict[lang];
  elTitle.textContent = t.title;
  elLangBtn.textContent = t.btn;
  elTotalLabel.textContent = t.total;
  elLimitLabel.textContent = t.limitLabel;
  elLimitInput.placeholder = t.limitPh;
  elSaveLimitBtn.textContent = t.saveLimit;
  elName.placeholder = t.namePh;
  elAmount.placeholder = t.amountPh;
  elAddBtn.textContent = t.add;
  elErr.textContent = t.err;
  render();
}

function render() {
  elList.innerHTML = '';
  let sum = 0;
  expenses.forEach((item, index) => {
    sum += item.amount;
    const li = document.createElement('li');

    const info = document.createElement('div');
    info.className = 'item-info';

    const titleSpan = document.createElement('span');
    titleSpan.className = 'item-title';
    titleSpan.textContent = item.name;

    const metaSpan = document.createElement('span');
    metaSpan.className = 'item-meta';
    metaSpan.textContent = `${dict[lang].cats[item.category]} • ${item.date}`;

    info.appendChild(titleSpan);
    info.appendChild(metaSpan);

    const right = document.createElement('div');
    right.className = 'item-right';

    const sumSpan = document.createElement('span');
    sumSpan.className = 'item-sum';
    sumSpan.textContent = `${item.amount.toLocaleString()} ₸`;

    const delBtn = document.createElement('button');
    delBtn.className = 'del-btn';
    delBtn.textContent = '✕';
    delBtn.type = 'button';
    delBtn.onclick = () => {
      expenses.splice(index, 1);
      saveAndRender();
    };

    right.appendChild(sumSpan);
    right.appendChild(delBtn);

    li.appendChild(info);
    li.appendChild(right);
    elList.appendChild(li);
  });

  elTotalAmount.textContent = `${sum.toLocaleString()} ₸`;
  updateBudgetUI(sum);
}

function saveAndRender() {
  localStorage.setItem('audit_expenses', JSON.stringify(expenses));
  render();
}

elSaveLimitBtn.addEventListener('click', () => {
  const val = parseFloat(elLimitInput.value);
  if (isNaN(val) || val < 0) {
    budgetLimit = 0;
    elLimitInput.value = '';
    localStorage.removeItem('audit_budget_limit');
  } else {
    budgetLimit = val;
    localStorage.setItem('audit_budget_limit', String(budgetLimit));
  }
  render();
});

document.getElementById('expenseForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = elName.value.trim();
  const amount = parseFloat(elAmount.value);
  if (!name || isNaN(amount) || amount <= 0) {
    elErr.style.display = 'block';
    return;
  }
  elErr.style.display = 'none';
  const now = new Date().toLocaleDateString('ru-RU');
  expenses.unshift({ name, category: elCat.value, amount, date: now });
  elName.value = '';
  elAmount.value = '';
  saveAndRender();
});

elLangBtn.addEventListener('click', () => {
  lang = lang === 'kk' ? 'ru' : 'kk';
  updateTexts();
});

updateTexts();
