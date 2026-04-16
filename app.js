// ... (Keep your existing DB initialization and uploadFiles code) ...

let currentOpenFolder = null;

async function renderVault() {
    const folders = await getAllFromStore("folders");
    const folderView = document.getElementById('folder-list-view');
    
    folderView.innerHTML = "";
    
    folders.forEach(folder => {
        const row = document.createElement('div');
        row.style = "padding: 20px; background: #fff; margin-bottom: 10px; border-radius: 12px; cursor: pointer; border: 1px solid #eee; display: flex; align-items: center; font-weight: bold;";
        row.innerHTML = `📁 ${folder.name}`;
        row.onclick = () => openFolder(folder.name);
        folderView.appendChild(row);
    });

    // If we are currently looking inside a folder, refresh its view
    if (currentOpenFolder) openFolder(currentOpenFolder);
}

async function openFolder(folderName) {
    currentOpenFolder = folderName;
    const allFiles = await getAllFromStore("files");
    const folderFiles = allFiles.filter(f => f.folder === folderName);

    // Hide Folder List, Show File Detail
    document.getElementById('folder-list-view').style.display = "none";
    document.getElementById('file-detail-view').style.display = "block";
    document.getElementById('back-btn').style.display = "block";
    document.getElementById('current-folder-title').innerText = folderName;

    const grid = document.getElementById('file-grid');
    grid.innerHTML = "";

    if (folderFiles.length === 0) {
        grid.innerHTML = "<p>This folder is empty.</p>";
    }

    folderFiles.forEach(file => {
        const item = document.createElement('div');
        item.className = 'file-item';
        const url = URL.createObjectURL(file.data);

        let media = "";
        if (file.type.startsWith('image/')) media = `<img src="${url}">`;
        else if (file.type.startsWith('video/')) media = `<video src="${url}" controls></video>`;
        else if (file.type.startsWith('audio/')) media = `🎵<audio src="${url}" controls></audio>`;
        else media = `📄<br><a href="${url}" target="_blank">View PDF</a>`;

        item.innerHTML = `${media}<span class="file-name">${file.name}</span>
                          <button class="del-btn" onclick="deleteFile(${file.id})">×</button>`;
        grid.appendChild(item);
    });
}

function showFolderList() {
    currentOpenFolder = null;
    document.getElementById('folder-list-view').style.display = "block";
    document.getElementById('file-detail-view').style.display = "none";
    document.getElementById('back-btn').style.display = "none";
    renderVault();
}

// Ensure uploadFiles uses the current folder if one is open
async function uploadFiles(files) {
    // If no folder is open, default to 'General'
    const folderName = currentOpenFolder || "General";
    for (let file of files) {
        await addToStore("files", {
            folder: folderName,
            name: file.name,
            type: file.type,
            data: file 
        });
    }
    renderVault();
}