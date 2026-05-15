// SheGuide Community & Mentorship Hub

// ==================== TAB SWITCHING ====================
function switchTab(tab) {
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById('section-' + tab).classList.add('active');
}

// ==================== COMMUNITY POSTS ====================
const communityPosts = [
    {
        avatar: '👩‍💻', avatarBg: '#ff6b6b', user: 'Tendai M.',
        badge: 'mentor', badgeText: 'Mentor',
        content: 'Ladies, I just got my first tech internship! 🎉 A year ago I didn\'t even know how to code. If you\'re doubting yourself, DON\'T. You can do this! Anyone need advice on breaking into tech?',
        tags: ['Career', 'Tech', 'Motivation'],
        likes: 42, replies: 12, time: '2 hours ago'
    },
    {
        avatar: '🦋', avatarBg: '#a855f7', user: 'Anonymous',
        badge: 'anonymous', badgeText: 'Anonymous',
        content: 'I\'m struggling with workplace harassment and I don\'t know what to do. My supervisor keeps making inappropriate comments and I\'m scared to report it because I need this job. Has anyone been through this? 😔',
        tags: ['Workplace', 'Harassment', 'Need Advice'],
        likes: 28, replies: 35, time: '4 hours ago'
    },
    {
        avatar: '👩‍🏫', avatarBg: '#4da3ff', user: 'Dr. Chipo',
        badge: 'mentor', badgeText: 'Mentor',
        content: 'Financial independence is EVERYTHING. I started saving just $10 a month 5 years ago. Now I have enough for a down payment on a house. Start small, stay consistent. Let me know if you want my budgeting template! 🏠💰',
        tags: ['Finance', 'Budgeting', 'Women Empowerment'],
        likes: 67, replies: 18, time: '6 hours ago'
    },
    {
        avatar: '🌻', avatarBg: '#2ed573', user: 'Ruvimbo',
        badge: 'new', badgeText: 'New Member',
        content: 'Just joined SheGuide and I\'m already feeling so supported! 💕 I\'m a single mom trying to go back to school. Any tips on balancing studies and parenting?',
        tags: ['Education', 'Parenting', 'Support'],
        likes: 15, replies: 22, time: '8 hours ago'
    },
    {
        avatar: '💪', avatarBg: '#ffd166', user: 'Nyasha K.',
        badge: 'mentor', badgeText: 'Mentor',
        content: 'Reminder: Your value is NOT determined by your relationship status. You are complete on your own. Focus on your goals, your health, and your happiness. The right person will ADD to your life, not complete it. ✨',
        tags: ['Self-Love', 'Relationships', 'Mental Health'],
        likes: 89, replies: 14, time: '12 hours ago'
    }
];

function renderCommunityPosts() {
    const container = document.getElementById('communityPosts');
    
    communityPosts.forEach(post => {
        const card = document.createElement('div');
        card.className = 'post-card';
        card.innerHTML = `
            <div class="post-header">
                <div class="post-avatar" style="background:${post.avatarBg};">${post.avatar}</div>
                <div>
                    <div class="post-user">${post.user} 
                        <span class="post-badge badge-${post.badge}">${post.badgeText}</span>
                    </div>
                    <div style="color:var(--muted);font-size:0.8em;">${post.time}</div>
                </div>
            </div>
            <div class="post-content">${post.content}</div>
            <div class="post-tags">
                ${post.tags.map(t => `<span class="post-tag">#${t}</span>`).join('')}
            </div>
            <div class="post-actions">
                <span class="post-action">❤️ ${post.likes} Likes</span>
                <span class="post-action">💬 ${post.replies} Replies</span>
                <span class="post-action">🔄 Share</span>
            </div>
        `;
        container.appendChild(card);
    });
}

// ==================== MENTORSHIP ====================
const mentors = [
    {
        avatar: '👩‍💻', name: 'Tendai Moyo',
        role: 'Software Engineer at Google',
        bio: 'Self-taught developer. Passionate about getting more African women into tech.',
        tags: ['Coding', 'Career Change', 'Interviews'],
        industry: 'Technology'
    },
    {
        avatar: '👩‍⚖️', name: 'Advocate Chipo',
        role: 'Human Rights Lawyer',
        bio: '15 years fighting for women\'s rights. Specialized in domestic violence and property law.',
        tags: ['Legal Rights', 'Domestic Violence', 'Property Law'],
        industry: 'Law'
    },
    {
        avatar: '👩‍🔬', name: 'Dr. Farai',
        role: 'Medical Doctor',
        bio: 'General practitioner focused on women\'s health. Here to answer your health questions.',
        tags: ['Health', 'Wellness', 'Mental Health'],
        industry: 'Healthcare'
    },
    {
        avatar: '👩‍💼', name: 'Nyasha B.',
        role: 'Business Coach & Entrepreneur',
        bio: 'Built 3 successful businesses from scratch. Specializing in helping women achieve financial independence.',
        tags: ['Business', 'Finance', 'Entrepreneurship'],
        industry: 'Business'
    },
    {
        avatar: '👩‍🎨', name: 'Rudo Arts',
        role: 'Creative Director',
        bio: 'Turning passion into profit. Helping creative women monetize their skills.',
        tags: ['Design', 'Freelancing', 'Creative Arts'],
        industry: 'Creative'
    },
    {
        avatar: '👩‍🏫', name: 'Prof. Memory',
        role: 'University Lecturer',
        bio: 'Education specialist. Helping women navigate higher education and scholarships.',
        tags: ['Education', 'Scholarships', 'Career Guidance'],
        industry: 'Education'
    }
];

function renderMentors() {
    const grid = document.getElementById('mentorGrid');
    
    mentors.forEach(mentor => {
        const card = document.createElement('div');
        card.className = 'mentor-card';
        card.onclick = () => requestMentorship(mentor.name);
        card.innerHTML = `
            <div class="mentor-avatar">${mentor.avatar}</div>
            <div class="mentor-name">${mentor.name}</div>
            <div class="mentor-role">${mentor.role}</div>
            <div class="mentor-bio">${mentor.bio}</div>
            <div class="mentor-tags">
                ${mentor.tags.map(t => `<span class="post-tag">${t}</span>`).join('')}
            </div>
            <button class="btn btn-primary" style="margin-top:12px;width:100%;">Request Mentorship</button>
        `;
        grid.appendChild(card);
    });
}

function requestMentorship(name) {
    alert(`✨ Mentorship request sent to ${name}!\n\n(In the full version, this would connect you via email or chat. For now, this simulates the connection.)`);
}

// ==================== CHAT SIMULATION ====================
const chatResponses = {
    'career': [
        "I hear you. Career stress is real, especially as a woman in male-dominated fields. What specifically is bothering you? 💼",
        "Remember: You deserve to be in that room just as much as anyone else. Imposter syndrome is a liar! 💪",
        "Have you considered finding a mentor in your field? Sometimes just having someone who's been there makes all the difference.",
        "Your skills and talent brought you this far. Don't let anyone make you feel small. You've got this! ✨"
    ],
    'relationship': [
        "Relationships can be so complicated. Your feelings are valid. Want to talk more about what's happening? 💕",
        "Remember: A healthy relationship should ADD to your life, not drain you. Your peace matters.",
        "Sometimes the strongest thing you can do is walk away from what's hurting you. You deserve happiness.",
        "Have you spoken to anyone else about this? Sometimes getting an outside perspective helps. I'm here for you. 🌸"
    ],
    'confidence': [
        "Let me tell you something: You are AMAZING. Sometimes we forget our own light. What's making you doubt yourself? ✨",
        "Write down 3 things you've accomplished this year. Sometimes seeing it on paper reminds us how capable we are!",
        "Confidence isn't about being perfect - it's about knowing you can handle whatever comes. And you CAN. 💪",
        "Start small. Celebrate tiny wins. Confidence is built one step at a time. You're already on the journey! 🌻"
    ],
    'family': [
        "Family pressure can be overwhelming. Your path is YOURS to walk. What expectations are you dealing with? 👨‍👩‍👧",
        "It's hard when the people we love don't understand our choices. But you have to live YOUR life, not theirs.",
        "Have you tried having an honest conversation with them? Sometimes they don't realize the pressure they're putting on you.",
        "You are not a disappointment. You are brave for choosing your own path. That takes incredible strength. 💖"
    ],
    'default': [
        "Thank you for sharing that with me. It takes courage to open up. How long has this been on your mind? 💕",
        "I'm really glad you told me. You don't have to carry this alone. What would help you feel better right now?",
        "That sounds really challenging. Have you taken any steps to address it, or is this the first time you're talking about it?",
        "Remember: Asking for help is a sign of STRENGTH, not weakness. You've already taken the first step by talking about it. 🌸",
        "I want you to know that you matter. Your feelings matter. Whatever you're going through, you WILL get through it. 💪✨"
    ]
};

function quickChat(topic) {
    const input = document.getElementById('chatInput');
    const topics = {
        'career': 'I\'m feeling so stressed about my career. I feel like I don\'t belong...',
        'relationship': 'I\'m having problems in my relationship and I don\'t know what to do...',
        'confidence': 'I\'ve been feeling really low about myself lately. My confidence is gone...',
        'family': 'My family is putting so much pressure on me and I feel trapped...'
    };
    input.value = topics[topic] || '';
    sendChat();
}

function sendChat() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    if (!message) return;
    
    // Add user message
    addChatMessage(message, 'you');
    input.value = '';
    
    // Simulate typing delay
    setTimeout(() => {
        // Determine which category of responses to use
        let category = 'default';
        if (message.toLowerCase().includes('career') || message.toLowerCase().includes('work') || message.toLowerCase().includes('job')) category = 'career';
        else if (message.toLowerCase().includes('relationship') || message.toLowerCase().includes('boyfriend') || message.toLowerCase().includes('husband')) category = 'relationship';
        else if (message.toLowerCase().includes('confiden') || message.toLowerCase().includes('self') || message.toLowerCase().includes('worth')) category = 'confidence';
        else if (message.toLowerCase().includes('family') || message.toLowerCase().includes('parent') || message.toLowerCase().includes('pressure')) category = 'family';
        
        const responses = chatResponses[category];
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        addChatMessage(randomResponse, 'them');
    }, 1500);
}

function addChatMessage(text, who) {
    const box = document.getElementById('chatBox');
    const msg = document.createElement('div');
    msg.className = 'chat-msg ' + who;
    msg.innerHTML = `
        <div class="chat-avatar" style="background:${who === 'them' ? 'rgba(168,85,247,0.2)' : 'rgba(77,163,255,0.2)'};">
            ${who === 'them' ? '🌸' : '👩'}
        </div>
        <div>
            <div class="chat-bubble">${text}</div>
            <div class="chat-time">Just now</div>
        </div>
    `;
    box.appendChild(msg);
    box.scrollTop = box.scrollHeight;
}

// ==================== BUDGET PLANNER ====================
let budgetCategories = [
    { name: 'Rent/Housing', amount: 0, color: '#ff6b6b', icon: '🏠' },
    { name: 'Food & Groceries', amount: 0, color: '#ffd166', icon: '🛒' },
    { name: 'Transport', amount: 0, color: '#4da3ff', icon: '🚌' },
    { name: 'Utilities', amount: 0, color: '#a855f7', icon: '💡' },
    { name: 'Savings', amount: 0, color: '#2ed573', icon: '💰' }
];

function renderBudget() {
    const container = document.getElementById('budgetCategories');
    container.innerHTML = '';
    
    budgetCategories.forEach((cat, index) => {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;gap:10px;margin:10px 0;padding:10px;background:rgba(255,255,255,0.03);border-radius:10px;';
        row.innerHTML = `
            <span style="font-size:1.5em;">${cat.icon}</span>
            <span style="flex:1;font-weight:600;">${cat.name}</span>
            <span style="color:var(--muted);">$</span>
            <input type="number" value="${cat.amount}" onchange="updateBudget(${index}, this.value)" 
                   style="width:100px;padding:8px;border-radius:8px;border:1px solid var(--card-border);background:var(--card);color:var(--text);text-align:right;">
            <button onclick="removeCategory(${index})" style="background:none;border:none;color:var(--peach);cursor:pointer;font-size:1.2em;">✕</button>
        `;
        container.appendChild(row);
    });
    
    updateTotal();
}

function updateBudget(index, value) {
    budgetCategories[index].amount = parseFloat(value) || 0;
    updateTotal();
}

function addCategory() {
    const name = prompt('Category name: (e.g., Entertainment, Education)');
    if (!name) return;
    budgetCategories.push({ name: name, amount: 0, color: '#a855f7', icon: '📌' });
    renderBudget();
}

function removeCategory(index) {
    budgetCategories.splice(index, 1);
    renderBudget();
}

function updateTotal() {
    const total = budgetCategories.reduce((sum, cat) => sum + cat.amount, 0);
    document.getElementById('totalBudget').textContent = '$' + total.toFixed(2);
    
    const bar = document.getElementById('budgetBar');
    bar.style.width = Math.min(100, (total / 1000) * 100) + '%';
    
    if (total > 1000) {
        bar.style.background = 'var(--peach)';
        document.getElementById('budgetStatus').textContent = '⚠️ Over $1000 - Review your spending';
    } else if (total > 500) {
        bar.style.background = '#ffd166';
        document.getElementById('budgetStatus').textContent = '📊 Moderate spending - Look for savings opportunities';
    } else {
        bar.style.background = 'var(--green)';
        document.getElementById('budgetStatus').textContent = '✅ Great! Your budget is well managed';
    }
}

function renderFinancialTips() {
    const tips = [
        '💰 Save at least 10% of your income every month',
        '📊 Track EVERY expense for 30 days to see where money really goes',
        '🏦 Open a separate savings account that is hard to access',
        '🛑 Avoid "lifestyle creep" - when income rises, keep expenses the same',
        '📚 Invest in learning - best return on investment is yourself',
        '🤝 Join a women\'s savings group (chama/mukando) for accountability',
        '💳 Pay off high-interest debt before saving',
        '🏠 Start an emergency fund with 3-6 months of expenses',
        '📝 Negotiate your salary - women often earn less because they don\'t ask'
    ];
    
    const container = document.getElementById('financialTips');
    tips.forEach(tip => {
        const div = document.createElement('div');
        div.style.cssText = 'padding:10px;margin:8px 0;background:rgba(46,213,115,0.05);border-radius:10px;border-left:3px solid var(--green);';
        div.textContent = tip;
        container.appendChild(div);
    });
}

// ==================== INIT ====================
window.onload = function() {
    renderCommunityPosts();
    renderMentors();
    renderBudget();
    renderFinancialTips();
    console.log('💬 SheGuide Community Hub Ready!');
};
