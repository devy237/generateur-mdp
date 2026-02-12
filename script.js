// Générateur de Mot de Passe - Version Professionnelle
class PasswordGenerator {
    constructor() {
        // Éléments DOM
        this.elements = {
            passwordText: document.getElementById('passwordText'),
            copyBtn: document.getElementById('copyBtn'),
            generateBtn: document.getElementById('generateBtn'),
            copyAllBtn: document.getElementById('copyAllBtn'),
            lengthSlider: document.getElementById('lengthSlider'),
            lengthValue: document.getElementById('lengthValue'),
            charCount: document.getElementById('charCount'),
            strengthBadge: document.getElementById('strengthBadge'),
            strengthFill: document.getElementById('strengthFill'),
            refreshPage: document.getElementById('refreshPage')
        };

        // Options
        this.options = {
            uppercase: document.getElementById('uppercase'),
            lowercase: document.getElementById('lowercase'),
            numbers: document.getElementById('numbers'),
            symbols: document.getElementById('symbols')
        };

        // Caractères disponibles
        this.characters = {
            uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            lowercase: 'abcdefghijklmnopqrstuvwxyz',
            numbers: '0123456789',
            symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
        };

        // État
        this.currentPassword = '';
        this.passwordHistory = [];
        this.isGenerating = false;

        // Initialisation
        this.init();
    }

    init() {
        // Événements
        this.elements.generateBtn.addEventListener('click', () => this.generate());
        this.elements.copyBtn.addEventListener('click', () => this.copyToClipboard());
        this.elements.copyAllBtn.addEventListener('click', () => this.copyToClipboard());
        this.elements.refreshPage.addEventListener('click', (e) => {
            e.preventDefault();
            location.reload();
        });

        // Slider
        this.elements.lengthSlider.addEventListener('input', (e) => {
            const length = e.target.value;
            this.elements.lengthValue.textContent = length;
            this.elements.charCount.textContent = `Longueur: ${length}`;
            this.generate();
        });

        // Options
        Object.values(this.options).forEach(option => {
            option.addEventListener('change', () => this.generate());
        });

        // Génération initiale
        this.generate();

        // Raccourcis clavier
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'c') {
                this.copyToClipboard();
            }
            if (e.key === 'Enter' || e.key === ' ') {
                this.generate();
                e.preventDefault();
            }
            if (e.key === 'r' || e.key === 'R') {
                location.reload();
            }
        });
    }

    generate() {
        if (this.isGenerating) return;
        
        this.isGenerating = true;
        
        // Récupérer les paramètres
        const length = parseInt(this.elements.lengthSlider.value);
        const selectedOptions = this.getSelectedOptions();
        
        // Validation
        if (selectedOptions.length === 0) {
            this.showError('Sélectionnez au moins un type de caractère');
            this.isGenerating = false;
            return;
        }

        // Construction du pool de caractères
        let characterPool = '';
        selectedOptions.forEach(option => {
            characterPool += this.characters[option];
        });

        // Génération sécurisée
        let password = '';
        const poolLength = characterPool.length;
        
        // On s'assure d'avoir au moins un caractère de chaque type sélectionné
        selectedOptions.forEach(option => {
            const randomIndex = Math.floor(Math.random() * this.characters[option].length);
            password += this.characters[option][randomIndex];
        });

        // Compléter avec des caractères aléatoires
        for (let i = password.length; i < length; i++) {
            const randomIndex = Math.floor(Math.random() * poolLength);
            password += characterPool[randomIndex];
        }

        // Mélanger le mot de passe
        password = this.shuffleString(password);

        // Mise à jour de l'interface
        this.currentPassword = password;
        this.passwordHistory.unshift(password);
        
        // Limiter l'historique à 10 entrées
        if (this.passwordHistory.length > 10) {
            this.passwordHistory.pop();
        }

        // Animation
        this.animatePasswordDisplay();
        
        // Mettre à jour la force
        this.updateStrength(password);
        
        this.isGenerating = false;
    }

    getSelectedOptions() {
        const selected = [];
        if (this.options.uppercase.checked) selected.push('uppercase');
        if (this.options.lowercase.checked) selected.push('lowercase');
        if (this.options.numbers.checked) selected.push('numbers');
        if (this.options.symbols.checked) selected.push('symbols');
        return selected;
    }

    shuffleString(str) {
        const array = str.split('');
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array.join('');
    }

    animatePasswordDisplay() {
        const passwordElement = this.elements.passwordText;
        const newPassword = this.currentPassword;
        
        // Effet de transition
        passwordElement.style.opacity = '0';
        passwordElement.style.transform = 'translateY(-10px)';
        
        setTimeout(() => {
            passwordElement.textContent = newPassword;
            passwordElement.style.opacity = '1';
            passwordElement.style.transform = 'translateY(0)';
            
            // Effet de brillance
            passwordElement.style.textShadow = '0 0 10px rgba(0, 217, 255, 0.5)';
            setTimeout(() => {
                passwordElement.style.textShadow = 'none';
            }, 1000);
        }, 300);
    }

    async copyToClipboard() {
        if (!this.currentPassword) return;

        try {
            await navigator.clipboard.writeText(this.currentPassword);
            this.showCopySuccess();
        } catch (err) {
            // Fallback pour les anciens navigateurs
            const textArea = document.createElement('textarea');
            textArea.value = this.currentPassword;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showCopySuccess();
        }
    }

    showCopySuccess() {
        // Animation du bouton de copie
        const copyBtn = this.elements.copyBtn;
        copyBtn.classList.add('copied');
        
        // Changer temporairement le texte du mot de passe
        const originalText = this.elements.passwordText.textContent;
        this.elements.passwordText.textContent = '✓ Copié dans le presse-papier !';
        this.elements.passwordText.style.color = '#00ff9d';
        
        // Remettre à la normale après 2 secondes
        setTimeout(() => {
            copyBtn.classList.remove('copied');
            this.elements.passwordText.textContent = originalText;
            this.elements.passwordText.style.color = '';
        }, 2000);
    }

    updateStrength(password) {
        let score = 0;
        const length = password.length;
        
        // Points pour la longueur
        if (length >= 8) score += 1;
        if (length >= 12) score += 2;
        if (length >= 16) score += 2;
        if (length >= 20) score += 1;
        
        // Points pour la diversité
        const hasUppercase = /[A-Z]/.test(password);
        const hasLowercase = /[a-z]/.test(password);
        const hasNumbers = /[0-9]/.test(password);
        const hasSymbols = /[^A-Za-z0-9]/.test(password);
        
        if (hasUppercase) score += 2;
        if (hasLowercase) score += 2;
        if (hasNumbers) score += 2;
        if (hasSymbols) score += 3;
        
        // Points négatifs pour les motifs
        if (/(.)\1{2,}/.test(password)) score -= 2; // Répétition
        if (/123|234|345|456|567|678|789/.test(password)) score -= 1; // Séquence numérique
        if (/abc|bcd|cde|def|efg|fgh|ghi/.test(password)) score -= 1; // Séquence alphabétique
        
        // Normaliser le score (0-20)
        score = Math.max(0, Math.min(score, 20));
        const percentage = (score / 20) * 100;
        
        // Mettre à jour la barre de force
        this.elements.strengthFill.style.width = `${percentage}%`;
        
        // Mettre à jour le badge
        let strengthText = 'Très faible';
        let strengthColor = '#ff4757';
        
        if (score >= 16) {
            strengthText = 'Très fort';
            strengthColor = '#00ff9d';
        } else if (score >= 12) {
            strengthText = 'Fort';
            strengthColor = '#90ff00';
        } else if (score >= 8) {
            strengthText = 'Moyen';
            strengthColor = '#ffbd00';
        } else if (score >= 4) {
            strengthText = 'Faible';
            strengthColor = '#ff8000';
        }
        
        this.elements.strengthBadge.textContent = strengthText;
        this.elements.strengthBadge.style.background = `linear-gradient(135deg, ${strengthColor}, ${strengthColor}dd)`;
        this.elements.strengthBadge.style.color = '#ffffff';
        this.elements.strengthBadge.style.borderColor = strengthColor;
    }

    showError(message) {
        const passwordElement = this.elements.passwordText;
        passwordElement.textContent = message;
        passwordElement.style.color = '#ff4757';
        passwordElement.style.fontStyle = 'italic';
        
        // Remettre à la normale après 3 secondes
        setTimeout(() => {
            passwordElement.textContent = this.currentPassword || 'Cliquez sur "Générer"';
            passwordElement.style.color = '';
            passwordElement.style.fontStyle = '';
        }, 3000);
    }
}

// Initialisation de l'application
let passwordGenerator;

document.addEventListener('DOMContentLoaded', () => {
    passwordGenerator = new PasswordGenerator();
    
    // Animation d'entrée
    document.querySelectorAll('.control-group').forEach((group, index) => {
        group.style.animationDelay = `${index * 0.1}s`;
    });
    
    // Service Worker pour PWA
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('service-worker.js')
            .then(() => console.log('Service Worker enregistré'))
            .catch(err => console.log('Service Worker échec:', err));
    }
    
    // Mode hors ligne
    window.addEventListener('online', () => {
        document.body.style.setProperty('--primary', '#00d9ff');
    });
    
    window.addEventListener('offline', () => {
        document.body.style.setProperty('--primary', '#ffbd00');
        passwordGenerator.showError('⚠️ Mode hors ligne - Fonctions limitées');
    });
});
EOF
