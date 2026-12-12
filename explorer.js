(() => {
  const panel = document.createElement('section');
  panel.className = 'explorer';
  panel.innerHTML = `<h2>案例检索</h2><div>
    <input type="search" placeholder="编号、文字或指标" aria-label="检索案例">
    <select aria-label="元素类型"><option value="">所有元素</option><option value="table">表格</option><option value="formula">公式</option></select>
    <select aria-label="缺陷模式"><option value="">全部模式</option></select>
    <label><input type="checkbox"> 只看标记</label><button>重置筛选</button>
    </div><p role="status"></p>`;
  const modes = [...document.querySelectorAll('.mode')];
  modes[0].before(panel);
  const [type, mode] = panel.querySelectorAll('select');
  const [query, only] = panel.querySelectorAll('input');
  const key = 'note-cases.v1';
  let saved = new Set();
  try { saved = new Set(JSON.parse(localStorage.getItem(key) || '[]')); } catch {}
  let group;
  const records = [];
  const zoom = document.createElement('dialog');
  zoom.className = 'crop-viewer';
  zoom.innerHTML = '<form method="dialog"><strong></strong><button type="button">原始尺寸</button><button>关闭</button></form><div><img alt=""></div>';
  document.body.append(zoom);
  const toggle = zoom.querySelector('button');
  toggle.onclick = () => {
    const expanded = zoom.classList.toggle('native');
    toggle.textContent = expanded ? '适应窗口' : '原始尺寸';
  };
  for (const el of document.querySelectorAll('.mode,section.case')) {
    if (el.classList.contains('mode')) {
      group = String(modes.indexOf(el));
      mode.add(new Option(el.querySelector('h2').textContent, group));
      continue;
    }
    const image = el.querySelector('img');
    const sample = image.getAttribute('src').split('/').pop().split('.')[0];
    const id = `case-${group}-${sample}`;
    el.id = id;
    const text = `${sample} ${el.textContent}`.normalize('NFKC').toLowerCase();
    const bar = document.createElement('div');
    bar.className = 'case-tools';
    const mark = document.createElement('button');
    const link = document.createElement('a');
    link.href = '#'+id;link.textContent = '定位链接';
    const inspect = document.createElement('button');
    inspect.textContent = '放大裁剪图';
    inspect.onclick = () => {
      zoom.classList.remove('native');toggle.textContent = '原始尺寸';
      zoom.querySelector('strong').textContent = sample;
      const img = zoom.querySelector('img');img.src = image.src;img.alt = image.alt;
      zoom.showModal();
    };
    mark.onclick = () => {
      if (saved.has(id)) saved.delete(id); else saved.add(id);
      try { localStorage.setItem(key, JSON.stringify([...saved])); } catch {}
      render();
    };
    bar.append(inspect,mark,link);el.querySelector('header').after(bar);
    records.push({el,group,id,text,mark,sample});
  }
  function render() {
    const terms = query.value.normalize('NFKC').toLowerCase().split(/\s+/).filter(Boolean);
    const visible = new Set();
    let count = 0;
    for (const r of records) {
      const marked = saved.has(r.id);
      r.mark.textContent = marked ? '已标记' : '标记复核';
      r.mark.setAttribute('aria-pressed',String(marked));
      r.el.hidden = !r.sample.startsWith(type.value) || (mode.value && r.group !== mode.value) ||
        (only.checked && !marked) || !terms.every(term => r.text.includes(term));
      if (!r.el.hidden) { count++; visible.add(r.group); }
    }
    modes.forEach((m,i) => m.hidden = !visible.has(String(i)));
    panel.querySelector('p').textContent = `展示 ${count} / ${records.length} 张案例卡 · 已标记 ${records.filter(r=>saved.has(r.id)).length} 张。多个模式可引用同一元素，顶部统计不随筛选变化。`;
  }
  panel.oninput = render;
  panel.querySelector('button').onclick = () => { query.value = type.value = mode.value = ''; only.checked = false; render(); };
  render();
  if (location.hash.startsWith('#case-')) document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();
