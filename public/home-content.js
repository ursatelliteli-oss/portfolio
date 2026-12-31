(() => {
  const descriptions = {
    'kidulting': ['An interactive family game that opens up conversations between parents and children.', '通过角色扮演与互动故事，促进亲子之间的情感沟通。'],
    'planetary-diet': ['A service design experience making the environmental impact of everyday food choices visible.', '以服务设计呈现日常饮食选择对环境的影响。'],
    'blue-algorithm': ['A speculative system exploring AI, water allocation and social equity.', '探索 AI、水资源分配与社会公平的思辨设计系统。'],
    'digital-hoarding': ['A visual investigation of digital accumulation, memory and identity.', '通过视觉研究探讨数字囤积、记忆与身份。'],
    'selfless-trace': ['A VR detective narrative combining psychological storytelling and spatial puzzles.', '结合心理叙事与空间解谜的 VR 侦探游戏。'],
    'petloop': ['A connected wearable, desktop robot and app for remote human–pet companionship.', '连接穿戴设备、桌面机器人与 App 的远程人宠陪伴系统。'],
    'eco-crowns': ['A transformable camping vehicle concept designed for shared outdoor experiences.', '面向共享户外体验的可变形露营车设计概念。'],
    'aegis-circle': ['A mobile experience supporting family health and everyday care.', '支持家庭健康与日常照护的移动端体验。'],
    'free-harness': ['A product design exploration of mobility and comfort for pets.', '探索宠物移动与舒适体验的产品设计。'],
    'longchi-umbrella': ['A home object concept focused on umbrella storage and daily use.', '围绕雨伞收纳与日常使用的家居产品概念。'],
    'cerebotune-serenity': ['An interactive EEG music therapy experience connecting feedback and interface design.', '结合脑电反馈与界面设计的音乐疗法交互体验。'],
    'targeting-x-bionic': ['A brand research project exploring sports technology and positioning.', '探索运动科技与品牌定位的研究项目。'],
    'timeclip': ['A tactile food storage time clip designed with visually impaired users in mind.', '面向视障用户设计的触觉食品存放时间记录夹。']
  };
  document.querySelectorAll('.project').forEach((card, i) => {
    const key = card.getAttribute('href').split('/').pop().replace('.html','');
    const info = card.querySelector('.project-info');
    if (!info) return;
    const [en, zh] = descriptions[key] || ['', ''];
    const description = document.createElement('p');
    description.className = 'project-summary';
    description.dataset.en = en;
    description.dataset.zh = zh;
    description.textContent = en;
    const action = document.createElement('span');
    action.className = 'project-action';
    action.dataset.en = 'View project ↗';
    action.dataset.zh = '查看项目 ↗';
    action.textContent = 'View project ↗';
    info.querySelector('div').append(description, action);
    const number = document.createElement('span');
    number.className = 'project-number';
    number.setAttribute('aria-hidden','true');
    number.textContent = String(i + 1).padStart(2,'0');
    info.append(number);
  });
})();
