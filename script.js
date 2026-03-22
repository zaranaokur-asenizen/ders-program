document.addEventListener('DOMContentLoaded', () => {
    const scheduleBody = document.getElementById('schedule-body');
    const editModal = document.getElementById('edit-modal');
    const inputSubject = document.getElementById('subject-name');
    const btnSave = document.getElementById('btn-save');
    const btnCancel = document.getElementById('btn-cancel');
    const btnDelete = document.getElementById('btn-delete');
    const colorSwatches = document.querySelectorAll('.color-swatch');
    
    // Klasik bir lise programı için varsayılan ayarlar (8 Ders, 5 Gün)
    const PERIODS = 8;
    const DAYS = 5;
    
    // LocalStorage'dan ders saatlerini al veya varsayılanı kullan
    let timeSlots = JSON.parse(localStorage.getItem('highSchoolTimeSlots')) || [
        "08:30 - 09:10",
        "09:20 - 10:00",
        "10:10 - 10:50",
        "11:00 - 11:40",
        "11:50 - 12:30",
        "13:15 - 13:55",
        "14:05 - 14:45",
        "14:55 - 15:35"
    ];

    // LocalStorage üzerinden kaydedilmiş programı al (Veri tabanı gibi)
    let scheduleData = JSON.parse(localStorage.getItem('highSchoolSchedule')) || {};
    
    let activeCell = null; // Hangi hücrenin düzenlendiğini takip eder
    let selectedColor = "rgba(255, 255, 255, 0.1)"; // Varsayılan renk

    // Tabloyu oluşturma fonksiyonu
    function renderSchedule() {
        scheduleBody.innerHTML = ''; // Önce temizle
        
        for (let row = 0; row < PERIODS; row++) {
            const tr = document.createElement('tr');
            
            // Saat Sütunu
            const timeTd = document.createElement('td');
            timeTd.className = 'time-cell';
            timeTd.dataset.row = row;
            timeTd.innerHTML = `<span style="font-size: 1.15rem;">${row + 1}. Ders</span><br><span style="font-size:0.85rem; color:rgba(255,255,255,0.6); font-weight:400;">${timeSlots[row]}</span>`;
            timeTd.addEventListener('click', () => openTimeModal(timeTd));
            tr.appendChild(timeTd);
            
            // Gün Sütunları (Pazartesiden Cumaya)
            for (let col = 0; col < DAYS; col++) {
                const td = document.createElement('td');
                const cellId = `${row}-${col}`; // Benzersiz hücre kimliği (örn: "0-0" Pazartesi 1. ders)
                td.dataset.row = row;
                td.dataset.col = col;
                
                // Eğer bu hücrenin bir verisi kaydedilmişse doldur
                if (scheduleData[cellId] && scheduleData[cellId].subject) {
                    td.innerHTML = `<span class="subject-name">${scheduleData[cellId].subject}</span>`;
                    td.style.backgroundColor = scheduleData[cellId].color;
                    // Kenarlığı seçilen renge göre biraz daha belirgin yap
                    td.style.border = `1px solid ${scheduleData[cellId].color.replace('0.4', '0.8').replace('0.3', '0.6')}`;
                } else {
                    td.innerHTML = `<span class="empty-slot">+ Ders Ekle</span>`;
                    td.style.backgroundColor = 'rgba(255, 255, 255, 0.04)';
                    td.style.border = '1px solid rgba(255, 255, 255, 0.05)';
                }
                
                // Hücreye tıklanınca modal'ı aç
                td.addEventListener('click', () => openModal(td));
                tr.appendChild(td);
            }
            
            scheduleBody.appendChild(tr);
        }
    }

    // Modal İşlemleri
    function openModal(tdElement) {
        activeCell = tdElement;
        const row = tdElement.dataset.row;
        const col = tdElement.dataset.col;
        const cellId = `${row}-${col}`;
        
        // Modal bilgilerini önceden veriyse ona göre ayarla
        const existingData = scheduleData[cellId];
        if (existingData && existingData.subject) {
            inputSubject.value = existingData.subject;
            selectedColor = existingData.color;
            btnDelete.style.display = 'block'; // Sadece veri varsa sil butonu görünsün
        } else {
            inputSubject.value = '';
            selectedColor = "rgba(255, 255, 255, 0.1)"; // Varsayılan camsı renk
            btnDelete.style.display = 'none';
        }
        
        // Renk paletindeki aktifi seç
        colorSwatches.forEach(swatch => {
            if (swatch.dataset.color === selectedColor) {
                swatch.classList.add('active');
            } else {
                swatch.classList.remove('active');
            }
        });
        
        editModal.classList.add('active');
        
        // Animasyon bitince inputa odaklan
        setTimeout(() => inputSubject.focus(), 100);
    }

    function closeModal() {
        editModal.classList.remove('active');
        activeCell = null;
    }

    function saveCell() {
        if (!activeCell) return;
        
        const row = activeCell.dataset.row;
        const col = activeCell.dataset.col;
        const cellId = `${row}-${col}`;
        const subjectValue = inputSubject.value.trim();
        
        if (subjectValue) {
            scheduleData[cellId] = {
                subject: subjectValue,
                color: selectedColor
            };
        } else {
            // Eğer ders adı silinip kaydedilirse, bu hücreyi temizle kabul et
            delete scheduleData[cellId];
        }
        
        saveAndRender();
        closeModal();
    }

    function deleteCell() {
        if (!activeCell) return;
        const row = activeCell.dataset.row;
        const col = activeCell.dataset.col;
        const cellId = `${row}-${col}`;
        
        delete scheduleData[cellId]; // Kayıttan sil
        saveAndRender();
        closeModal();
    }

    // Veriyi Storage'a kaydet ve tabloyu yenile
    function saveAndRender() {
        localStorage.setItem('highSchoolSchedule', JSON.stringify(scheduleData));
        renderSchedule();
    }

    // Olay Dinleyicileri (Event Listeners)
    btnSave.addEventListener('click', saveCell);
    btnCancel.addEventListener('click', closeModal);
    btnDelete.addEventListener('click', deleteCell);
    
    // Renk Seçimi
    colorSwatches.forEach(swatch => {
        swatch.addEventListener('click', () => {
            colorSwatches.forEach(s => s.classList.remove('active'));
            swatch.classList.add('active');
            selectedColor = swatch.dataset.color;
        });
    });

    // Modalın dışındaki alana tıklayınca kapatma
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) {
            closeModal();
        }
    });

    // Klavye Kısayolları (Enter -> Kaydet, Escape -> Kapat)
    document.addEventListener('keydown', (e) => {
        if (!editModal.classList.contains('active')) return;
        
        if (e.key === 'Enter') {
            saveCell();
        } else if (e.key === 'Escape') {
            closeModal();
        }
    });

    // ---- SAAT DÜZENLEME MANTIĞI ----
    const timeModal = document.getElementById('time-modal');
    const inputTime = document.getElementById('time-input');
    const btnTimeSave = document.getElementById('time-btn-save');
    const btnTimeCancel = document.getElementById('time-btn-cancel');
    let activeTimeRow = null;

    function openTimeModal(tdElement) {
        activeTimeRow = tdElement.dataset.row;
        inputTime.value = timeSlots[activeTimeRow];
        timeModal.classList.add('active');
        setTimeout(() => inputTime.focus(), 100);
    }

    function closeTimeModal() {
        timeModal.classList.remove('active');
        activeTimeRow = null;
    }

    function saveTime() {
        if (activeTimeRow === null) return;
        const timeValue = inputTime.value.trim();
        if (timeValue) {
            timeSlots[activeTimeRow] = timeValue;
            localStorage.setItem('highSchoolTimeSlots', JSON.stringify(timeSlots));
            renderSchedule();
        }
        closeTimeModal();
    }

    btnTimeSave.addEventListener('click', saveTime);
    btnTimeCancel.addEventListener('click', closeTimeModal);

    timeModal.addEventListener('click', (e) => {
        if (e.target === timeModal) closeTimeModal();
    });

    document.addEventListener('keydown', (e) => {
        if (timeModal.classList.contains('active')) {
            if (e.key === 'Enter') saveTime();
            else if (e.key === 'Escape') closeTimeModal();
        }
    });

    // Sayfa açıldığında tabloyu yarat
    renderSchedule();
});
