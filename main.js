
        // المنتجات
        const rewards = [
            { id: 1, name: 'كرت خصم كارفور 50 جنيه', store: 'كارفور', points: 100, image: '🛒' },
            { id: 2, name: 'كرت خصم كارفور 100 جنيه', store: 'كارفور', points: 180, image: '🛒' },
            { id: 3, name: 'كوبون أكازيون 30 جنيه', store: 'أكازيون', points: 60, image: '🏪' },
            { id: 4, name: 'كوبون أكازيون 75 جنيه', store: 'أكازيون', points: 140, image: '🏪' },
            { id: 5, name: 'كرت خصم كارفور 200 جنيه', store: 'كارفور', points: 350, image: '🛒' },
            { id: 6, name: 'كوبون أكازيون 150 جنيه', store: 'أكازيون', points: 270, image: '🏪' }
        ];

        let currentUser = null;
        let isLogin = true;

        // Initialize
        function init() {
            checkLoggedInUser();
            renderRewards();
        }

        // Check if user is logged in
        function checkLoggedInUser() {
            const userStr = localStorage.getItem('currentUser');
            if (userStr) {
                currentUser = JSON.parse(userStr);
                showDashboard();
            }
        }

        // Toggle between login and register
        document.getElementById('toggleLink').addEventListener('click', (e) => {
            e.preventDefault();
            isLogin = !isLogin;
            
            if (isLogin) {
                document.getElementById('authTitle').textContent = 'تسجيل الدخول';
                document.getElementById('authBtnText').textContent = 'دخول';
                document.getElementById('toggleText').textContent = 'ليس لديك حساب؟';
                document.getElementById('toggleLink').textContent = 'إنشاء حساب جديد';
                document.getElementById('nameGroup').style.display = 'none';
            } else {
                document.getElementById('authTitle').textContent = 'إنشاء حساب جديد';
                document.getElementById('authBtnText').textContent = 'تسجيل';
                document.getElementById('toggleText').textContent = 'لديك حساب؟';
                document.getElementById('toggleLink').textContent = 'تسجيل الدخول';
                document.getElementById('nameGroup').style.display = 'block';
            }
        });

        // Auth form submit
        document.getElementById('authForm').addEventListener('submit', (e) => {
            e.preventDefault();
            
            const email = document.getElementById('emailInput').value.trim();
            const password = document.getElementById('passwordInput').value.trim();
            const name = document.getElementById('nameInput').value.trim();

            if (!email || !password || (!isLogin && !name)) {
                showError('الرجاء ملء جميع الحقول');
                return;
            }

            if (isLogin) {
                loginUser(email, password);
            } else {
                registerUser(email, password, name);
            }
        });

        // Register user
        function registerUser(email, password, name) {
            const usersStr = localStorage.getItem('users');
            const users = usersStr ? JSON.parse(usersStr) : {};
            
            if (users[email]) {
                showError('البريد الإلكتروني مسجل مسبقاً');
                return;
            }

            const newUser = {
                email: email,
                password: password,
                name: name,
                points: 0,
                redeemedRewards: [],
                recycleHistory: []
            };

            users[email] = newUser;
            localStorage.setItem('users', JSON.stringify(users));
            localStorage.setItem('currentUser', JSON.stringify(newUser));
            
            currentUser = newUser;
            showDashboard();
        }

        // Login user
        function loginUser(email, password) {
            const usersStr = localStorage.getItem('users');
            const users = usersStr ? JSON.parse(usersStr) : {};
            
            if (!users[email]) {
                showError('البريد الإلكتروني أو كلمة المرور غير صحيحة');
                return;
            }

            const user = users[email];
            
            if (user.password !== password) {
                showError('البريد الإلكتروني أو كلمة المرور غير صحيحة');
                return;
            }

            // Initialize arrays if they don't exist
            if (!user.redeemedRewards) user.redeemedRewards = [];
            if (!user.recycleHistory) user.recycleHistory = [];

            localStorage.setItem('currentUser', JSON.stringify(user));
            currentUser = user;
            showDashboard();
        }

        // Show dashboard
        function showDashboard() {
            document.getElementById('authContainer').style.display = 'none';
            document.getElementById('dashboard').classList.add('active');
            document.getElementById('userName').textContent = currentUser.name;
            document.getElementById('userPoints').textContent = currentUser.points;
            renderRewards();
            renderHistory();
            renderStats();
        }

        // Show error
        function showError(message) {
            const errorMsg = document.getElementById('errorMsg');
            errorMsg.textContent = message;
            errorMsg.style.display = 'block';
            setTimeout(() => {
                errorMsg.style.display = 'none';
            }, 3000);
        }

        // Show success message
        function showSuccess(message) {
            const successDiv = document.createElement('div');
            successDiv.className = 'success-msg';
            successDiv.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
            document.body.appendChild(successDiv);
            
            setTimeout(() => {
                successDiv.remove();
            }, 3000);
        }

        // Switch tab
        function switchTab(tab) {
            const tabs = document.querySelectorAll('.tab');
            const sections = document.querySelectorAll('.content-section');
            
            tabs.forEach(t => t.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            
            event.target.closest('.tab').classList.add('active');
            document.getElementById(tab + 'Section').classList.add('active');

            // Update content when switching tabs
            if (tab === 'history') renderHistory();
            if (tab === 'stats') renderStats();
        }

        // Recycle item
        function recycleItem(type, pointsPerKg) {
            const input = document.getElementById(type + 'Input');
            const amount = parseFloat(input.value);
            
            if (!amount || amount <= 0) {
                showError('الرجاء إدخال كمية صحيحة');
                return;
            }

            const earnedPoints = Math.floor(amount * pointsPerKg);
            currentUser.points += earnedPoints;

            // Add to recycle history
            if (!currentUser.recycleHistory) currentUser.recycleHistory = [];
            currentUser.recycleHistory.push({
                type: type,
                amount: amount,
                points: earnedPoints,
                date: new Date().toISOString()
            });

            // Update localStorage
            updateUserInStorage();
            
            document.getElementById('userPoints').textContent = currentUser.points;
            input.value = '';
            
            showSuccess(`تم إضافة ${earnedPoints} نقطة! 🎉`);
            renderRewards();
            renderStats();
        }

        // Update user in localStorage
        function updateUserInStorage() {
            const usersStr = localStorage.getItem('users');
            const users = JSON.parse(usersStr);
            users[currentUser.email] = currentUser;
            localStorage.setItem('users', JSON.stringify(users));
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        }

        // Render rewards
        function renderRewards() {
            const grid = document.getElementById('rewardsGrid');
            grid.innerHTML = '';

            rewards.forEach(reward => {
                const canRedeem = currentUser && currentUser.points >= reward.points;
                
                const card = document.createElement('div');
                card.className = 'reward-card';
                card.innerHTML = `
                    <div class="reward-image">${reward.image}</div>
                    <div class="reward-content">
                        <div class="reward-name">${reward.name}</div>
                        <div class="reward-store"><i class="fas fa-store"></i> ${reward.store}</div>
                        <div class="reward-points">
                            <span class="points-cost">
                                <i class="fas fa-star"></i> ${reward.points}
                            </span>
                        </div>
                        <button class="redeem-btn" ${!canRedeem ? 'disabled' : ''} 
                                onclick="redeemReward(${reward.id}, ${reward.points})">
                            ${canRedeem ? '<i class="fas fa-check"></i> استبدال' : '<i class="fas fa-lock"></i> نقاط غير كافية'}
                        </button>
                    </div>
                `;
                grid.appendChild(card);
            });
        }

        // Redeem reward
        function redeemReward(rewardId, points) {
            if (currentUser.points < points) {
                showError('نقاطك غير كافية');
                return;
            }

            currentUser.points -= points;

            // Find the reward
            const reward = rewards.find(r => r.id === rewardId);
            
            // Generate unique coupon code
            const couponCode = generateCouponCode();
            
            // Save to redeemed rewards
            if (!currentUser.redeemedRewards) currentUser.redeemedRewards = [];
            const redemption = {
                reward: reward,
                code: couponCode,
                date: new Date().toISOString()
            };
            currentUser.redeemedRewards.push(redemption);

            // Update localStorage
            updateUserInStorage();
            
            document.getElementById('userPoints').textContent = currentUser.points;
            
            // Show QR code modal
            showQRModal(reward, couponCode);
            
            renderRewards();
            renderHistory();
        }

        // Generate random coupon code
        function generateCouponCode() {
            const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
            let code = '';
            for (let i = 0; i < 8; i++) {
                code += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            return code;
        }

        // Show QR Modal
        function showQRModal(reward, couponCode) {
            const modal = document.getElementById('qrModal');
            const qrContainer = document.getElementById('qrCode');
            
            // Clear previous QR code
            qrContainer.innerHTML = '';
            
            // Create QR code data
            const qrData = JSON.stringify({
                code: couponCode,
                reward: reward.name,
                store: reward.store,
                points: reward.points,
                user: currentUser.email,
                date: new Date().toISOString()
            });
            
            // Generate QR code
            new QRCode(qrContainer, {
                text: qrData,
                width: 200,
                height: 200,
                colorDark: "#667eea",
                colorLight: "#ffffff",
                correctLevel: QRCode.CorrectLevel.H
            });
            
            // Set modal content
            document.getElementById('couponCode').textContent = couponCode;
            document.getElementById('modalStore').textContent = reward.store;
            document.getElementById('modalReward').textContent = reward.name;
            
            // Show modal
            modal.classList.add('active');
        }

        // Close QR Modal
        function closeQRModal() {
            const modal = document.getElementById('qrModal');
            modal.classList.remove('active');
        }

        // Render history
        function renderHistory() {
            const historyList = document.getElementById('historyList');
            
            if (!currentUser.redeemedRewards || currentUser.redeemedRewards.length === 0) {
                historyList.innerHTML = `
                    <div class="history-empty">
                        <i class="fas fa-inbox"></i>
                        <h3>لا توجد مكافآت مستبدلة بعد</h3>
                        <p>ابدأ بإعادة التدوير لجمع النقاط واستبدال المكافآت!</p>
                    </div>
                `;
                return;
            }

            historyList.innerHTML = '';
            
            // Sort by date (newest first)
            const sortedHistory = [...currentUser.redeemedRewards].reverse();
            
            sortedHistory.forEach((item, index) => {
                const date = new Date(item.date);
                const formattedDate = date.toLocaleDateString('ar-EG', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                });

                const historyItem = document.createElement('div');
                historyItem.className = 'history-item';
                historyItem.innerHTML = `
                    <div class="history-info">
                        <div class="history-reward">${item.reward.name}</div>
                        <div class="history-details">
                            <i class="fas fa-store"></i> ${item.reward.store} | 
                            <i class="fas fa-calendar"></i> ${formattedDate}
                        </div>
                    </div>
                    <div class="history-code">${item.code}</div>
                    <button class="view-qr-btn" onclick='viewQRCode(${JSON.stringify(item).replace(/'/g, "&apos;")})'>
                        <i class="fas fa-qrcode"></i> عرض QR
                    </button>
                `;
                historyList.appendChild(historyItem);
            });
        }

        // View QR code from history
        function viewQRCode(item) {
            showQRModal(item.reward, item.code);
        }

        // Render stats
        function renderStats() {
            const statsGrid = document.getElementById('statsGrid');
            const recycleHistory = document.getElementById('recycleHistory');

            // Calculate stats
            let totalPlastic = 0;
            let totalPaper = 0;
            let totalMetal = 0;
            let totalPoints = 0;

            if (currentUser.recycleHistory) {
                currentUser.recycleHistory.forEach(item => {
                    if (item.type === 'plastic') totalPlastic += item.amount;
                    if (item.type === 'paper') totalPaper += item.amount;
                    if (item.type === 'metal') totalMetal += item.amount;
                    totalPoints += item.points;
                });
            }

            const totalRecycled = totalPlastic + totalPaper + totalMetal;
            const totalRedeemed = currentUser.redeemedRewards ? currentUser.redeemedRewards.length : 0;

            // Render stat cards
            statsGrid.innerHTML = `
                <div class="stat-card blue">
                    <div class="stat-icon"><i class="fas fa-bottle-water"></i></div>
                    <div class="stat-value">${totalPlastic.toFixed(1)}</div>
                    <div class="stat-label">كيلو بلاستيك</div>
                </div>
                <div class="stat-card green">
                    <div class="stat-icon"><i class="fas fa-file-alt"></i></div>
                    <div class="stat-value">${totalPaper.toFixed(1)}</div>
                    <div class="stat-label">كيلو ورق</div>
                </div>
                <div class="stat-card orange">
                    <div class="stat-icon"><i class="fas fa-box"></i></div>
                    <div class="stat-value">${totalMetal.toFixed(1)}</div>
                    <div class="stat-label">كيلو معادن</div>
                </div>
                <div class="stat-card purple">
                    <div class="stat-icon"><i class="fas fa-gift"></i></div>
                    <div class="stat-value">${totalRedeemed}</div>
                    <div class="stat-label">مكافأة مستبدلة</div>
                </div>
            `;

            // Render recycle history
            if (!currentUser.recycleHistory || currentUser.recycleHistory.length === 0) {
                recycleHistory.innerHTML = `
                    <div class="history-empty">
                        <i class="fas fa-recycle"></i>
                        <h3>لا توجد عمليات إعادة تدوير بعد</h3>
                        <p>ابدأ بإعادة التدوير لحماية البيئة وجمع النقاط!</p>
                    </div>
                `;
                return;
            }

            recycleHistory.innerHTML = '';
            
            // Sort by date (newest first)
            const sortedHistory = [...currentUser.recycleHistory].reverse();
            
            sortedHistory.forEach(item => {
                const date = new Date(item.date);
                const formattedDate = date.toLocaleDateString('ar-EG', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                });

                const typeNames = {
                    plastic: 'بلاستيك',
                    paper: 'ورق',
                    metal: 'معادن'
                };

                const typeIcons = {
                    plastic: 'fa-bottle-water',
                    paper: 'fa-file-alt',
                    metal: 'fa-box'
                };

                const typeColors = {
                    plastic: '#3498db',
                    paper: '#2ecc71',
                    metal: '#f39c12'
                };

                const historyItem = document.createElement('div');
                historyItem.className = 'history-item';
                historyItem.innerHTML = `
                    <div class="history-info">
                        <div class="history-reward">
                            <i class="fas ${typeIcons[item.type]}" style="color: ${typeColors[item.type]}"></i>
                            ${typeNames[item.type]} - ${item.amount} كيلو
                        </div>
                        <div class="history-details">
                            <i class="fas fa-star"></i> +${item.points} نقطة | 
                            <i class="fas fa-calendar"></i> ${formattedDate}
                        </div>
                    </div>
                `;
                recycleHistory.appendChild(historyItem);
            });
        }

        // Logout
        function logout() {
            localStorage.removeItem('currentUser');
            currentUser = null;
            document.getElementById('dashboard').classList.remove('active');
            document.getElementById('authContainer').style.display = 'flex';
            document.getElementById('emailInput').value = '';
            document.getElementById('passwordInput').value = '';
            document.getElementById('nameInput').value = '';
        }

        // Initialize on load
        init();

