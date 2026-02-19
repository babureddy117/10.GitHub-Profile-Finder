// DOM elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const profile = document.getElementById('profile');

// GitHub API base URL
const API_URL = 'https://api.github.com/users/';

// Event listeners
searchBtn.addEventListener('click', handleSearch);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch();
});

// Main search handler
async function handleSearch() {
    const username = searchInput.value.trim();
    
    if (!username) {
        showError('Please enter a GitHub username');
        return;
    }

    hideAll();
    loading.classList.remove('hidden');

    try {
        const userData = await fetchUserData(username);
        const reposData = await fetchUserRepos(username);
        displayProfile(userData, reposData);
    } catch (err) {
        showError(err.message);
    } finally {
        loading.classList.add('hidden');
    }
}

// Fetch user profile data
async function fetchUserData(username) {
    const response = await fetch(`${API_URL}${username}`);
    
    if (response.status === 404) {
        throw new Error('User not found. Please check the username and try again.');
    }
    
    if (response.status === 403) {
        throw new Error('API rate limit exceeded. Please try again later.');
    }
    
    if (!response.ok) {
        throw new Error('Failed to fetch user data. Please try again.');
    }
    
    return await response.json();
}

// Fetch user repositories
async function fetchUserRepos(username) {
    const response = await fetch(`${API_URL}${username}/repos?sort=updated&per_page=6`);
    
    if (!response.ok) {
        throw new Error('Failed to fetch repositories.');
    }
    
    return await response.json();
}

// Display profile data
function displayProfile(user, repos) {
    document.getElementById('avatar').src = user.avatar_url;
    document.getElementById('name').textContent = user.name || user.login;
    document.getElementById('username').textContent = `@${user.login}`;
    document.getElementById('username').href = user.html_url;
    document.getElementById('bio').textContent = user.bio || 'No bio available';
    document.getElementById('repos').textContent = user.public_repos;
    document.getElementById('followers').textContent = user.followers;
    document.getElementById('following').textContent = user.following;

    displayRepositories(repos);
    profile.classList.remove('hidden');
}

// Display repositories
function displayRepositories(repos) {
    const repoList = document.getElementById('repoList');
    repoList.innerHTML = '';

    if (repos.length === 0) {
        repoList.innerHTML = '<p style="color: #586069;">No repositories found.</p>';
        return;
    }

    repos.forEach(repo => {
        const repoCard = document.createElement('div');
        repoCard.className = 'repo-card';
        
        repoCard.innerHTML = `
            <h4><a href="${repo.html_url}" target="_blank">${repo.name}</a></h4>
            <p>${repo.description || 'No description available'}</p>
            <span class="repo-stars">⭐ ${repo.stargazers_count} stars</span>
        `;
        
        repoList.appendChild(repoCard);
    });
}

// Show error message
function showError(message) {
    error.textContent = message;
    error.classList.remove('hidden');
}

// Hide all sections
function hideAll() {
    loading.classList.add('hidden');
    error.classList.add('hidden');
    profile.classList.add('hidden');
}
