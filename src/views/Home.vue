<template>
  <div class="home-page">
    <div class="home-bg-decor decor-a"></div>
    <div class="home-bg-decor decor-b"></div>

    <header class="topbar">
      <div class="topbar-left">
        <img class="topbar-icon" src="/favicon.svg" alt="" />
        <span class="topbar-title">{{ t('appNameShort') }}</span>
        <span class="topbar-divider desktop-only"></span>
        <span class="topbar-sub desktop-only">{{ t('console') }}</span>
      </div>
      <div class="topbar-right desktop-only">
        <button class="topbar-btn" @click="openDomainCheck">
          <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" />
          </svg>
          {{ t('domainCheck') }}
        </button>
        <button class="topbar-btn" @click="openCloudflareConsole">
          <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3" />
          </svg>
          {{ t('openInCloudflare') }}
        </button>
        <button v-if="installPrompt" class="topbar-btn" @click="promptInstall" :title="t('installApp')">
          <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
          </svg>
          {{ t('installApp') }}
        </button>
        <button class="topbar-btn" @click="toggleTheme" :title="t('toggleTheme')" :aria-label="t('toggleTheme')">
          <svg v-if="theme === 'light'" viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
          </svg>
          <svg v-else viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8">
            <circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </svg>
        </button>
        <button class="topbar-btn" @click="toggleDensity" :title="t('toggleDensity')" :aria-label="t('toggleDensity')">
          <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M4 6h16M4 12h16M4 18h16" /><path v-if="density === 'comfortable'" d="M4 9h16M4 15h16" opacity=".45" />
          </svg>
        </button>
        <select class="topbar-btn lang-select" v-model="locale" @change="setLocale(locale)" :title="t('language')" :aria-label="t('language')">
          <option v-for="item in AVAILABLE_LOCALES" :key="item.code" :value="item.code">{{ item.label }}</option>
        </select>
        <button class="topbar-btn" @click="logout">
          <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5M21 12H9" />
          </svg>
          {{ t('signOut') }}
        </button>
      </div>
      <div class="topbar-mobile-actions mobile-only">
        <button class="topbar-btn domain-check-mobile" @click="openDomainCheck" :title="t('domainCheck')" :aria-label="t('domainCheck')">
          <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" />
          </svg>
        </button>
        <button class="menu-toggle" @click="showMobileMenu = true" :aria-label="t('menu')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
        </button>
      </div>
    </header>

    <div v-if="showMobileMenu" class="drawer-overlay" @click="showMobileMenu = false">
      <aside class="drawer" @click.stop>
        <div class="drawer-header">
          <img src="/favicon.svg" alt="" />
          <span>{{ t('appName') }}</span>
          <button class="drawer-close" @click="showMobileMenu = false">✕</button>
        </div>
        <nav class="drawer-nav">
          <button @click="mobileAction(openDomainCheck)">
            <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>
            {{ t('domainCheck') }}
          </button>
          <button @click="mobileAction(openCloudflareConsole)">
            <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3" /></svg>
            {{ t('openInCloudflare') }}
          </button>
          <button @click="mobileAction(toggleTheme)">
            <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
            {{ t('toggleTheme') }}
          </button>
          <button @click="mobileAction(toggleDensity)">
            <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
            {{ t('toggleDensity') }}
          </button>
          <button @click="mobileAction(toggleLocale)">
            <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" /></svg>
            {{ localeInfo(locale).label }}
          </button>
          <button v-if="installPrompt" @click="mobileAction(promptInstall)">
            <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></svg>
            {{ t('installApp') }}
          </button>
          <button @click="mobileAction(logout)">
            <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5M21 12H9" /></svg>
            {{ t('signOut') }}
          </button>
        </nav>
      </aside>
    </div>

    <main class="main">
      <div class="page-heading">
        <div>
          <h1>{{ t('objectStorage') }}</h1>
          <p>{{ t('objectStorageDesc') }}</p>
        </div>
        <div class="stat-chips">
          <div class="stat-chip">
            <span class="stat-num">{{ data.folders.length }}</span>
            <span class="stat-label">{{ t('folders') }}</span>
          </div>
          <div class="stat-chip">
            <span class="stat-num">{{ data.objects.length }}</span>
            <span class="stat-label">{{ t('objects') }}</span>
          </div>
        </div>
      </div>

      <div
        class="content-card"
        @dragenter.prevent="onDragEnter"
        @dragover.prevent
        @dragleave.prevent="onDragLeave"
        @drop.prevent="onDrop"
      >
        <div v-if="isDragging" class="drop-overlay">
          <div class="drop-box">{{ t('dropToUpload') }}</div>
        </div>
        <div v-if="booting" class="boot-overlay" role="status" aria-live="polite">
          <div class="boot-box">
            <svg class="spin" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="#f38020" stroke-width="3" opacity=".25" />
              <path d="M12 2a10 10 0 0 1 10 10" stroke="#f38020" stroke-width="3" stroke-linecap="round" />
            </svg>
            <span>{{ t('loadingBuckets') }}</span>
          </div>
        </div>
        <div v-if="error" class="alert-error">
          <span class="alert-icon">!</span>
          <span>{{ error }}</span>
          <button class="alert-retry" @click="refreshList">{{ t('retry') }}</button>
        </div>

        <div class="toolbar">
          <div class="toolbar-left">
            <label class="btn btn-primary" :title="t('uploadLimitHint', { count: MAX_UPLOAD_FILES })">
              <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />
              </svg>
              {{ uploading ? t('uploading') : t('uploadFiles') }}
              <input
                type="file"
                class="upload-input"
                multiple
                :disabled="uploading"
                :aria-label="t('uploadFiles')"
                @change="handleUpload"
              />
            </label>
            <button class="btn" @click="handleCreateFolder">
              <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2z" /><path d="M12 11v6M9 14h6" />
              </svg>
              {{ t('addFolder') }}
            </button>
            <button class="btn" :class="{ 'btn-compress-on': compressSettings.enabled }" @click="openCompressionSettings" :title="t('imageCompression')">
              <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8">
                <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" />
              </svg>
              {{ t('imageCompression') }}
              <span v-if="compressSettings.enabled" class="compress-on-dot"></span>
            </button>
            <button class="btn" :disabled="selected.size === 0" @click="handleBatchDownload">
              <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
              </svg>
              {{ t('downloadSelected') }}
            </button>
            <button class="btn btn-danger" :disabled="selected.size === 0" @click="handleDelete">
              <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              </svg>
              {{ t('deleteSelected') }}<span v-if="selected.size" class="count-badge">{{ selected.size }}</span>
            </button>
          </div>
          <div class="toolbar-right">
            <div class="search-box">
              <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8">
                <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
              </svg>
              <input
                v-model="searchDraft"
                type="text"
                :placeholder="t('searchPlaceholder')"
                :aria-label="t('searchPlaceholder')"
                @keyup.enter="applySearch"
              />
              <button v-if="searchQuery" class="search-clear" :title="t('clearSearch')" :aria-label="t('clearSearch')" @click="clearSearch">✕</button>
            </div>
            <div class="sort-box">
              <select v-model="sortBy" :aria-label="t('sortBy')" @change="applySort">
                <option value="">{{ t('sortDefault') }}</option>
                <option value="name">{{ t('sortName') }}</option>
                <option value="size">{{ t('sortSize') }}</option>
                <option value="lastModified">{{ t('sortModified') }}</option>
              </select>
              <button class="btn sort-order" :title="t('toggleSortOrder')" :aria-label="t('toggleSortOrder')" @click="toggleSortOrder">
                {{ order === 'asc' ? '↑' : '↓' }}
              </button>
            </div>
            <button class="btn refresh-btn" @click="refreshList" :title="t('refresh')" :aria-label="t('refresh')">
              <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M21 2v6h-6M3 12a9 9 0 0 1 15-6.7L21 8M3 22v-6h6M21 12a9 9 0 0 1-15 6.7L3 16" />
              </svg>
            </button>
            <button
              class="btn view-toggle"
              @click="toggleViewMode"
              :title="viewMode === 'list' ? t('viewGrid') : t('viewList')"
              :aria-label="`${t('switchView')}：${viewMode === 'list' ? t('viewGrid') : t('viewList')}`"
              :aria-pressed="viewMode === 'grid'"
            >
              <svg v-if="viewMode === 'list'" viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8">
                <rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" />
              </svg>
              <svg v-else viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
              </svg>
            </button>
            <div class="breadcrumb" ref="breadcrumbRef">
              <button class="bucket-trigger" @click="showBucketMenu = !showBucketMenu">
                <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M4 7h16M4 12h16M4 17h10" />
                </svg>
                {{ currentBucket }}
                <span class="caret">▾</span>
              </button>
              <div v-if="showBucketMenu" class="bucket-menu">
                <div class="bucket-menu-title">{{ t('switchBucket') }}</div>
                <div v-if="bucketRestricted" class="bucket-menu-hint">{{ t('bucketRestrictedHint') }}</div>
                <div
                  v-for="b in buckets"
                  :key="b"
                  class="bucket-option"
                  :class="{ active: b === currentBucket }"
                  role="button"
                  tabindex="0"
                  @click="switchBucket(b)"
                  @keydown.enter.prevent="switchBucket(b)"
                  @keydown.space.prevent="switchBucket(b)"
                >
                  <svg viewBox="0 0 24 24" class="btn-icon" fill="none" stroke="currentColor" stroke-width="1.8">
                    <path d="M4 7h16M4 12h16M4 17h10" />
                  </svg>
                  <span>{{ b }}</span>
                  <span class="bucket-object-count">{{ t('bucketObjectsCount', { count: bucketStats[b] || 0 }) }}</span>
                  <span v-if="b === currentBucket" class="option-check">✓</span>
                  <button
                    class="bucket-config"
                    :title="t('bucketSettings')"
                    :aria-label="`${t('bucketSettings')} ${b}`"
                    @click.stop="openBucketSettings(b)"
                  >⚙</button>
                  <button
                    class="bucket-delete"
                    :disabled="(bucketStats[b] || 0) > 0"
                    :title="(bucketStats[b] || 0) > 0 ? t('bucketDeleteDisabled') : t('deleteBucket')"
                    :aria-label="`${t('deleteBucket')} ${b}`"
                    @click.stop="handleDeleteBucket(b)"
                  >✕</button>
                </div>
                <button class="bucket-create" @click="handleCreateBucket">
                  <span>＋</span> {{ t('createBucket') }}
                </button>
              </div>
              <span class="crumb-path" v-for="(c, i) in crumbs" :key="i">
                <span class="crumb-sep">/</span>
                <a href="#" @click.prevent="setPrefix(crumbs.slice(0, i + 1).join('/') + '/')">{{ c }}</a>
              </span>
            </div>
          </div>
        </div>

        <div v-if="resumableTasks.length" class="resume-banner" role="status">
          <div class="resume-banner-text">
            <strong>{{ t('resumeTitle') }}</strong>
            <span>{{ t('resumeHint', { count: resumableTasks.length }) }}</span>
          </div>
          <button class="btn" @click="resumeInputRef?.click()">{{ t('resumeSelectFiles') }}</button>
          <input
            ref="resumeInputRef"
            type="file"
            multiple
            class="upload-input"
            :aria-label="t('resumeSelectFiles')"
            @change="handleResumePick"
          />
        </div>

        <div v-if="uploadQueue.length" class="upload-panel">
          <div class="upload-panel-head">
            <div class="upload-panel-title">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />
              </svg>
              {{ t('uploadQueueTitle') }}
              <span class="upload-count">{{ uploadDoneCount }}/{{ uploadQueue.length }}</span>
            </div>
            <button class="upload-clear" :disabled="uploadDoneCount === 0" @click="clearFinishedUploads">
              {{ t('uploadClearFinished') }}
            </button>
          </div>
          <div class="upload-list">
            <div v-for="item in uploadQueue" :key="item.id" class="upload-item" :class="`is-${item.status}`">
              <span class="upload-file-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" />
                </svg>
              </span>
              <div class="upload-info">
                <div class="upload-line">
                  <span class="upload-name" :title="item.name">{{ item.name }}</span>
                  <span class="upload-size">{{ formatSize(item.size) }}</span>
                </div>
                <div
                  class="upload-progress"
                  role="progressbar"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  :aria-valuenow="item.progress"
                  :aria-valuetext="`${item.progress}% ${uploadStatusText(item)}`"
                  :aria-label="item.name"
                >
                  <div class="upload-progress-bar" :style="{ width: item.progress + '%' }"></div>
                </div>
                <div class="upload-line upload-status-line">
                  <span class="upload-status" role="status" aria-live="polite">{{ uploadStatusText(item) }}</span>
                  <span class="upload-rate">
                    <span v-if="item.status === 'uploading'" class="upload-speed">{{ formatSpeed(item.speed) }}</span>
                    <span v-if="item.status === 'uploading' || item.status === 'signing'" class="upload-percent">{{ item.progress }}%</span>
                  </span>
                </div>
              </div>
              <div class="upload-controls">
                <button
                  v-if="item.status === 'uploading' || item.status === 'signing'"
                  class="upload-control"
                  :title="t('uploadPause')"
                  :aria-label="t('uploadPause')"
                  @click="pauseUpload(item.id)"
                >Ⅱ</button>
                <button
                  v-if="item.status === 'paused'"
                  class="upload-control"
                  :title="t('uploadResume')"
                  :aria-label="t('uploadResume')"
                  @click="resumeUpload(item.id)"
                >▶</button>
                <button
                  v-if="item.status === 'error' || item.status === 'cancelled'"
                  class="upload-control"
                  :title="t('uploadRetry')"
                  :aria-label="t('uploadRetry')"
                  @click="retryUpload(item.id)"
                >↻</button>
                <button
                  v-if="item.status !== 'success'"
                  class="upload-control"
                  :title="t('uploadCancel')"
                  :aria-label="t('uploadCancel')"
                  @click="cancelUpload(item.id)"
                >✕</button>
                <button
                  v-if="item.status === 'success'"
                  class="upload-control"
                  :title="t('uploadRemove')"
                  :aria-label="t('uploadRemove')"
                  @click="removeUpload(item.id)"
                >✕</button>
              </div>
            </div>
          </div>
        </div>

        <div v-if="searchQuery" class="search-banner" role="status">
          <span>{{ t('searchScopeHint', { count: data.matched || 0 }) }}</span>
          <span v-if="searchScanTruncated" class="search-truncated">{{ t('searchScanTruncated') }}</span>
          <button v-if="searchHasMore" class="btn search-more" :disabled="loading" @click="loadMoreSearch">
            {{ t('loadMoreResults') }}
          </button>
          <button class="search-clear-btn" @click="clearSearch">{{ t('clearSearch') }}</button>
        </div>

        <div class="table-wrap">
          <template v-if="viewMode === 'list'">
          <table class="entry-table">
            <thead class="desktop-only">
              <tr>
                <th style="width: 44px"></th>
                <th>{{ t('name') }}</th>
                <th style="width: 120px">{{ t('size') }}</th>
                <th style="width: 180px">{{ t('modified') }}</th>
                <th style="width: 170px" class="actions-head">{{ t('actions') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="5" class="loading-row">
                  <svg class="spin" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="#f38020" stroke-width="3" opacity=".25" />
                    <path d="M12 2a10 10 0 0 1 10 10" stroke="#f38020" stroke-width="3" stroke-linecap="round" />
                  </svg>
                  {{ t('loading') }}
                </td>
              </tr>
              <template v-else>
                <tr
                  v-if="prefix && !searchQuery"
                  class="folder-row entry-row go-up-row"
                  role="button"
                  tabindex="0"
                  @click="goUp"
                  @keydown.enter.prevent="goUp"
                  @keydown.space.prevent="goUp"
                >
                  <td class="col-check"></td>
                  <td class="name-cell">
                    <span class="icon-box folder"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2z" /></svg></span>
                    <span class="entry-name">{{ t('goUp') }}</span>
                    <span class="mobile-meta">{{ t('goUp') }}</span>
                  </td>
                  <td class="cell-muted col-size">—</td>
                  <td class="cell-muted col-time">—</td>
                  <td class="actions col-actions"></td>
                </tr>
                <tr
                  v-for="folder in filteredFolders"
                  :key="folder"
                  class="folder-row entry-row"
                  role="button"
                  tabindex="0"
                  @click="enterFolder(folder)"
                  @keydown.enter.prevent="enterFolder(folder)"
                  @keydown.space.prevent="enterFolder(folder)"
                >
                  <td class="col-check"></td>
                  <td class="name-cell">
                    <span class="icon-box folder"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2z" /></svg></span>
                    <span class="entry-name">{{ displayName(folder) }}</span>
                  </td>
                  <td class="cell-muted col-size">—</td>
                  <td class="cell-muted col-time">—</td>
                  <td class="actions col-actions">
                    <button
                      class="action-btn"
                      :aria-label="`${t('renameFolder')} ${displayName(folder)}`"
                      :title="t('renameFolder')"
                      @click.stop="handleRenameFolder(folder)"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>
                    </button>
                    <button
                      class="action-btn danger"
                      :aria-label="`${t('delete')} ${displayName(folder)}`"
                      :title="t('delete')"
                      @click.stop="handleDeleteFolder(folder)"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /></svg>
                    </button>
                  </td>
                </tr>
                <tr v-for="obj in filteredObjects" :key="obj.key" class="entry-row object-row" @click="openDetail(obj.key)">
                  <td class="col-check" @click.stop>
                    <input
                      type="checkbox"
                      :checked="selected.has(obj.key)"
                      :aria-label="displayName(obj.key)"
                      @change="toggle(obj.key)"
                    />
                  </td>
                  <td class="name-cell">
                    <span v-if="isImage(obj.key)" v-thumb="obj.key" class="icon-box thumb">
                      <img v-if="thumbnails[obj.key]" :src="thumbnails[obj.key]" :alt="displayName(obj.key)" @error="onThumbError(obj.key)" />
                      <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></svg>
                    </span>
                    <span v-else class="icon-box file"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></svg></span>
                    <a class="entry-name entry-link" href="#" @click.prevent.stop="openDetail(obj.key)">{{ displayName(obj.key) }}</a>
                  </td>
                  <td class="cell-muted col-size">{{ formatSize(obj.size) }}</td>
                  <td class="cell-muted col-time">{{ formatTime(obj.lastModified) }}</td>
                  <td class="actions col-actions">
                    <button class="action-btn" @click.stop="openAccessLinks(obj.key)" :title="t('accessLinks')" :aria-label="`${t('accessLinks')} ${displayName(obj.key)}`">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.5 1.5" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.5-1.5" /></svg>
                    </button>
                    <button class="action-btn" @click.stop="handleDownload(obj.key)" :title="t('download')" :aria-label="`${t('download')} ${displayName(obj.key)}`">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" /></svg>
                    </button>
                    <button class="action-btn" @click.stop="handleCopyMove(obj.key)" :title="t('copyMove')" :aria-label="`${t('copyMove')} ${displayName(obj.key)}`">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
                    </button>
                    <button class="action-btn" @click.stop="handleRename(obj.key)" :title="t('rename')" :aria-label="`${t('rename')} ${displayName(obj.key)}`">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>
                    </button>
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
          </template>

          <div v-else class="entry-grid">
            <div v-if="loading" class="grid-loading">
              <svg class="spin" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="#f38020" stroke-width="3" opacity=".25" />
                <path d="M12 2a10 10 0 0 1 10 10" stroke="#f38020" stroke-width="3" stroke-linecap="round" />
              </svg>
              {{ t('loading') }}
            </div>
            <template v-else>
              <div
                v-if="prefix && !searchQuery"
                class="grid-card go-up-card"
                role="button"
                tabindex="0"
                @click="goUp"
                @keydown.enter.prevent="goUp"
                @keydown.space.prevent="goUp"
              >
                <div class="grid-preview">
                  <span class="grid-icon folder"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2z" /></svg></span>
                </div>
                <div class="grid-info">
                  <span class="grid-name">{{ t('goUp') }}</span>
                  <span class="grid-meta">—</span>
                </div>
              </div>
              <div
                v-for="folder in filteredFolders"
                :key="folder"
                class="grid-card folder-card"
                role="button"
                tabindex="0"
                @click="enterFolder(folder)"
                @keydown.enter.prevent="enterFolder(folder)"
                @keydown.space.prevent="enterFolder(folder)"
              >
                <div class="grid-preview">
                  <span class="grid-icon folder"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2z" /></svg></span>
                </div>
                <div class="grid-info">
                  <span class="grid-name" :title="displayName(folder)">{{ displayName(folder) }}</span>
                  <span class="grid-meta">{{ t('folders') }}</span>
                </div>
                <div class="grid-actions">
                  <button
                    class="action-btn"
                    :aria-label="`${t('renameFolder')} ${displayName(folder)}`"
                    :title="t('renameFolder')"
                    @click.stop="handleRenameFolder(folder)"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>
                  </button>
                  <button
                    class="action-btn danger"
                    :aria-label="`${t('delete')} ${displayName(folder)}`"
                    :title="t('delete')"
                    @click.stop="handleDeleteFolder(folder)"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /></svg>
                  </button>
                </div>
              </div>
              <div
                v-for="obj in filteredObjects"
                :key="obj.key"
                class="grid-card object-card"
                :class="{ selected: selected.has(obj.key) }"
                @click="openDetail(obj.key)"
              >
                <div class="grid-preview">
                  <label class="grid-check" @click.stop>
                    <input
                      type="checkbox"
                      :checked="selected.has(obj.key)"
                      :aria-label="displayName(obj.key)"
                      @change="toggle(obj.key)"
                    />
                  </label>
                  <span v-if="isImage(obj.key)" v-thumb="obj.key" class="grid-thumb">
                    <img v-if="thumbnails[obj.key]" :src="thumbnails[obj.key]" :alt="displayName(obj.key)" @error="onThumbError(obj.key)" />
                    <span v-else class="grid-icon file"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></svg></span>
                  </span>
                  <span v-else class="grid-icon file"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></svg></span>
                </div>
                <div class="grid-info">
                  <a class="grid-name entry-link" href="#" :title="displayName(obj.key)" @click.prevent.stop="openDetail(obj.key)">{{ displayName(obj.key) }}</a>
                  <span class="grid-meta">{{ formatSize(obj.size) }} · {{ formatTime(obj.lastModified) }}</span>
                </div>
                <div class="grid-actions">
                  <button class="action-btn" @click.stop="openAccessLinks(obj.key)" :title="t('accessLinks')" :aria-label="`${t('accessLinks')} ${displayName(obj.key)}`">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.5 1.5" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.5-1.5" /></svg>
                  </button>
                  <button class="action-btn" @click.stop="handleDownload(obj.key)" :title="t('download')" :aria-label="`${t('download')} ${displayName(obj.key)}`">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" /></svg>
                  </button>
                  <button class="action-btn" @click.stop="handleCopyMove(obj.key)" :title="t('copyMove')" :aria-label="`${t('copyMove')} ${displayName(obj.key)}`">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
                  </button>
                  <button class="action-btn" @click.stop="handleRename(obj.key)" :title="t('rename')" :aria-label="`${t('rename')} ${displayName(obj.key)}`">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>
                  </button>
                </div>
              </div>
            </template>
          </div>

          <div v-if="!loading && filteredFolders.length === 0 && filteredObjects.length === 0" class="empty-state">
            <div class="empty-illustration">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2z" />
              </svg>
            </div>
            <p>{{ searchQuery.trim() ? t('noSearchResults') : t('emptyFolder') }}</p>
            <span>{{ searchQuery.trim() ? t('noSearchResultsHint') : t('emptyFolderHint') }}</span>
          </div>
        </div>

        <div class="table-footer">
          <span class="footer-info">{{ t('showing') }} {{ filteredFolders.length + filteredObjects.length }} {{ t('items') }}</span>
          <div v-if="!searchQuery" class="pagination">
            <button class="btn" v-if="cursorStack.length" @click="prevPage">{{ t('previous') }}</button>
            <button class="btn" v-if="data.truncated && data.cursor" @click="nextPage">{{ t('next') }}</button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, h, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { NCheckbox, NInput } from 'naive-ui';
import { useRoute, useRouter } from 'vue-router';
import { t, locale, toggleLocale, setLocale, AVAILABLE_LOCALES, localeInfo } from '../i18n';
import { theme, density, toggleTheme, toggleDensity } from '../prefs';
import { installPrompt, promptInstall } from '../pwa';
import { apiError } from '../errors';
import { formatDateTime } from '../format';
import { dialog, message } from '../ui';
import { loadTasks, saveTasks, matchFile } from '../uploadStore';
import { loadCompressSettings, saveCompressSettings, compressImage, isCompressibleImage } from '../imageCompress';
import { qrDataUrl, markdownLink, htmlLink } from '../share';

const router = useRouter();
const route = useRoute();
/** 返回列表的空数据结构。 */
const emptyData = () => ({ folders: [], objects: [], cursor: null, truncated: false, customDomains: [] });

const buckets = ref([]);
const bucketStats = ref({});
const bucketRestricted = ref(false);
const accountId = ref('');
const currentBucket = ref('');
const showBucketMenu = ref(false);
const showMobileMenu = ref(false);
const compressSettings = ref(loadCompressSettings());
const breadcrumbRef = ref(null);
const thumbnails = ref({});
// 缩略图会话缓存：目录/视图切换时复用已生成的微调图，避免重复下载原图。
const thumbCache = new Map();
const thumbUrls = new Map();
const thumbQueue = [];
const thumbQueued = new Set();
let thumbActive = 0;
let thumbObserver = null;
let thumbSeq = 0;
let listRefreshTimer = null;
const THUMB_CONCURRENCY = 3;
const THUMB_EDGE = 200;
const THUMB_MAX_BYTES = 50 * 1024 * 1024;
const prefix = ref('');
// 搜索输入与已提交关键词分离：输入防抖后才触发全桶检索，避免逐字请求。
const SEARCH_PAGE_SIZE = 200;
const searchDraft = ref('');
const searchQuery = ref('');
const searchOffset = ref(0);
const searchHasMore = ref(false);
const searchScanTruncated = ref(false);
const sortBy = ref('');
const order = ref('asc');
// 视图模式持久化到 localStorage，刷新后保持用户选择。
const VIEW_MODE_KEY = 'r2-view-mode';
const viewMode = ref((() => {
  try {
    return localStorage.getItem(VIEW_MODE_KEY) === 'grid' ? 'grid' : 'list';
  } catch {
    return 'list';
  }
})());
let searchTimer = null;
const data = ref(emptyData());
const cursorStack = ref([]);
const loading = ref(false);
const uploading = ref(false);
// 刷新后从 localStorage 恢复未完成任务；运行时状态统一置为 paused 等待用户重新选择文件。
const uploadQueue = ref(loadTasks().map((task) => reactive(task)));
const resumeTargetId = ref(null);
const resumeInputRef = ref(null);
let persistTimer = null;
const isDragging = ref(false);
const booting = ref(true);
const error = ref('');
const selected = ref(new Set());

let loadSeq = 0;
let uploadSeq = uploadQueue.value.reduce((max, item) => Math.max(max, item.id), 0);
let backgroundCheckSeq = 0;
const uploadFiles = new Map();
const uploadControllers = new Map();

const crumbs = computed(() => prefix.value.split('/').filter(Boolean));
const resumableTasks = computed(() =>
  uploadQueue.value.filter(
    (item) =>
      ['paused', 'error', 'cancelled'].includes(item.status) && !uploadFiles.has(item.id)
  )
);
const uploadDoneCount = computed(
  () =>
    uploadQueue.value.filter((item) =>
      ['success', 'error', 'cancelled'].includes(item.status)
    ).length
);

// 关键词过滤与排序已下移到后端；这里只做展示，搜索在服务端扫描窗口内进行，而非只过滤当前页。
const filteredFolders = computed(() => data.value.folders || []);
const filteredObjects = computed(() => data.value.objects || []);

const IMAGE_EXTS = ['jpg', 'jpeg', 'jfif', 'pjpeg', 'pjp', 'png', 'apng', 'gif', 'webp', 'bmp', 'avif', 'svg', 'ico', 'heic', 'heif'];
const MAX_UPLOAD_FILES = 20;
const MAX_CONCURRENT_UPLOADS = 4;
const MAX_UPLOAD_BYTES = 1024 * 1024 * 1024 * 1024; // 1 TiB
// 5 MB 是 S3 兼容接口允许的最小分片大小；降到 5 MB 后 5~10 MB 文件也能分片续传。
const MULTIPART_THRESHOLD = 5 * 1024 * 1024;
const MULTIPART_PART_SIZE = 5 * 1024 * 1024;
const MAX_MULTIPART_PARTS = 10000;
const MAX_PART_BYTES = 5 * 1024 * 1024 * 1024; // S3 单分片上限 5 GiB
// 历史任务的 parts 按 10 MB 切片编号，恢复时必须沿用旧尺寸，否则会拼错对象。
const LEGACY_MULTIPART_PART_SIZE = 10 * 1024 * 1024;
const MAX_ZIP_FILES = 100;
const MAX_ZIP_BYTES = 500 * 1024 * 1024;
/** 判断对象扩展名是否属于图片。 */
function isImage(key) {
  const ext = key.split('.').pop()?.toLowerCase();
  return IMAGE_EXTS.includes(ext);
}

/** 点击页面空白处时关闭桶菜单。 */
function onDocumentClick(e) {
  if (showBucketMenu.value && breadcrumbRef.value && !breadcrumbRef.value.contains(e.target)) {
    showBucketMenu.value = false;
  }
}

/** 离开页面前落盘上传任务，并在有活动任务时提示确认。 */
function onBeforeUnload(e) {
  clearTimeout(persistTimer);
  saveTasks(uploadQueue.value);
  const active = uploadQueue.value.some((item) =>
    ['signing', 'uploading', 'paused'].includes(item.status)
  );
  if (!uploading.value && !active) return;
  e.preventDefault();
  e.returnValue = '';
  return '';
}

/** 缩略图加载失败时回退为文件图标，并清理缓存。 */
function onThumbError(key) {
  delete thumbnails.value[key];
  thumbCache.delete(key);
}

/** 批量为图片请求内联预签名 URL（仅签名，不下载图片本体）。 */
async function loadThumbnailUrls(objects) {
  const images = objects.filter((o) => isImage(o.key));
  const seq = ++thumbSeq;
  thumbUrls.clear();
  thumbQueue.length = 0;
  thumbQueued.clear();
  // 优先恢复会话缓存中已生成的缩略图，避免再次下载与解码原图。
  const next = {};
  images.forEach((obj) => {
    const cached = thumbCache.get(obj.key);
    if (cached && cached.size === obj.size && cached.lastModified === obj.lastModified) {
      next[obj.key] = cached.dataUrl;
    }
  });
  thumbnails.value = next;
  if (images.length === 0) return;
  try {
    // 单次最多 100 个 key，分批签名。
    for (let i = 0; i < images.length; i += 100) {
      const chunk = images.slice(i, i + 100);
      const res = await fetch('/api/presign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bucket: currentBucket.value,
          keys: chunk.map((item) => item.key),
          operation: 'get',
          disposition: 'inline',
        }),
      });
      if (seq !== thumbSeq) return;
      if (!res.ok) return;
      const json = await res.json();
      chunk.forEach((obj, index) => {
        if (json.urls?.[index]) thumbUrls.set(obj.key, json.urls[index]);
      });
    }
    // 浏览器不支持 IntersectionObserver 时退化为直接入队（仍受并发限制）。
    if (!ensureThumbObserver()) {
      images.forEach((obj) => {
        if (!thumbnails.value[obj.key]) enqueueThumb(obj.key);
      });
    }
  } catch {
    // 签名失败不影响列表可用性，保留文件图标即可。
  }
}

/** 下载单张图片并在浏览器内缩放为小缩略图，结果写入会话缓存。 */
async function generateThumbnail(key) {
  const seq = thumbSeq;
  let url = thumbUrls.get(key);
  // 预签名请求可能仍在途中，短暂等待其就绪。
  for (let i = 0; !url && i < 8; i += 1) {
    if (seq !== thumbSeq) return;
    await new Promise((resolve) => setTimeout(resolve, 200));
    url = thumbUrls.get(key);
  }
  const obj = data.value.objects.find((item) => item.key === key);
  if (!url || !obj || seq !== thumbSeq) return;
  // SVG 是矢量小图，直接使用预签名 URL 即可。
  if (/\.svg$/i.test(key)) {
    thumbnails.value = { ...thumbnails.value, [key]: url };
    return;
  }
  // 超大文件不下载生成缩略图，避免长时间占用带宽与内存。
  if (obj.size > THUMB_MAX_BYTES) return;
  const res = await fetch(url);
  if (!res.ok || seq !== thumbSeq) return;
  const blob = await res.blob();
  let bitmap;
  try {
    bitmap = await createImageBitmap(blob, { resizeWidth: THUMB_EDGE });
  } catch {
    bitmap = await createImageBitmap(blob);
  }
  try {
    const w = bitmap.width;
    const h = bitmap.height;
    const scale = Math.min(1, THUMB_EDGE / Math.max(w, h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/webp', 0.72);
    const finalUrl = dataUrl.startsWith('data:image/webp') ? dataUrl : canvas.toDataURL('image/jpeg', 0.72);
    thumbCache.set(key, { size: obj.size, lastModified: obj.lastModified, dataUrl: finalUrl });
    if (seq === thumbSeq) thumbnails.value = { ...thumbnails.value, [key]: finalUrl };
  } finally {
    bitmap.close?.();
  }
}

/** 按并发上限消费缩略图生成队列。 */
function pumpThumbQueue() {
  while (thumbActive < THUMB_CONCURRENCY && thumbQueue.length) {
    const key = thumbQueue.shift();
    thumbActive += 1;
    generateThumbnail(key)
      .catch(() => {})
      .finally(() => {
        thumbActive -= 1;
        thumbQueued.delete(key);
        pumpThumbQueue();
      });
  }
}

/** 将可见图片加入缩略图生成队列。 */
function enqueueThumb(key) {
  if (thumbnails.value[key] || thumbQueued.has(key)) return;
  thumbQueued.add(key);
  thumbQueue.push(key);
  pumpThumbQueue();
}

/** 惰性创建 IntersectionObserver，确保指令挂载时观察者已就绪。 */
function ensureThumbObserver() {
  if (thumbObserver || typeof IntersectionObserver === 'undefined') return thumbObserver;
  thumbObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const key = entry.target.dataset.thumbKey;
        thumbObserver.unobserve(entry.target);
        if (key) enqueueThumb(key);
      }
    },
    { rootMargin: '250px 0px' }
  );
  return thumbObserver;
}

/** 局部指令：元素进入视口附近时才请求缩略图。 */
const vThumb = {
  mounted(el, binding) {
    el.dataset.thumbKey = binding.value;
    ensureThumbObserver()?.observe(el);
  },
  updated(el, binding) {
    if (el.dataset.thumbKey !== binding.value) {
      thumbObserver?.unobserve(el);
      el.dataset.thumbKey = binding.value;
      ensureThumbObserver()?.observe(el);
    }
  },
  unmounted(el) {
    thumbObserver?.unobserve(el);
    delete el.dataset.thumbKey;
  },
};

/** 根据当前目录或搜索模式生成对象展示名称。 */
function displayName(key) {
  // 全桶搜索结果的 key 从根目录开始，直接展示完整路径更利于定位。
  if (searchQuery.value) return key.replace(/\/$/, '');
  let name = key.startsWith(prefix.value) ? key.slice(prefix.value.length) : key;
  return name.replace(/\/$/, '');
}

/** 把字节数格式化为可读体积。 */
function formatSize(bytes) {
  if (bytes === undefined) return '-';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  if (bytes < 1024 * 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024 / 1024).toFixed(1)} GB`;
  return `${(bytes / (1024 * 1024 * 1024 * 1024)).toFixed(2)} TB`;
}

/** 把字节/秒格式化为可读上传速度。 */
function formatSpeed(bytesPerSec) {
  if (!bytesPerSec || bytesPerSec <= 0) return '';
  return `${formatSize(bytesPerSec)}/s`;
}

/** 按文件大小动态计算分片大小，保证分片数不超过 10000 且单片不超过 5 GiB。 */
function computePartSize(size) {
  const minByCount = Math.ceil(size / MAX_MULTIPART_PARTS);
  const partSize = Math.max(MULTIPART_PART_SIZE, minByCount);
  // 取整到 1 MB，避免奇怪的碎片尺寸。
  const aligned = Math.ceil(partSize / (1024 * 1024)) * (1024 * 1024);
  return Math.min(aligned, MAX_PART_BYTES);
}

/** 按当前语言格式化修改时间。 */
function formatTime(value) {
  return formatDateTime(value, locale.value);
}

/** 加载目录或搜索结果；append 用于搜索结果分页追加。 */
async function load(p, cursor, append = false) {
  if (!currentBucket.value) return;
  const seq = ++loadSeq;
  loading.value = true;
  error.value = '';
  if (!append) {
    data.value = emptyData();
    selected.value = new Set();
    searchOffset.value = 0;
  }
  try {
    const params = new URLSearchParams({ bucket: currentBucket.value, prefix: p });
    if (cursor && !searchQuery.value) params.set('cursor', cursor);
    if (searchQuery.value) {
      params.set('search', searchQuery.value);
      params.set('offset', String(searchOffset.value));
      params.set('limit', String(SEARCH_PAGE_SIZE));
    }
    if (sortBy.value) {
      params.set('sortBy', sortBy.value);
      params.set('order', order.value);
    }
    const res = await fetch(`/api/objects?${params.toString()}`);
    const json = await res.json();
    if (seq !== loadSeq) return;
    if (!res.ok) throw new Error(apiError(json.error, 'listFailed'));
    if (append) {
      const current = data.value;
      const existingKeys = new Set((current.objects || []).map((item) => item.key));
      data.value = {
        ...current,
        folders: [...new Set([...(current.folders || []), ...(json.folders || [])])],
        objects: [
          ...(current.objects || []),
          ...(json.objects || []).filter((item) => !existingKeys.has(item.key)),
        ],
        matched: json.matched,
        scanned: json.scanned,
      };
    } else {
      data.value = json;
    }
    searchHasMore.value = Boolean(json.hasMore);
    searchScanTruncated.value = Boolean(json.scanTruncated);
    loadThumbnailUrls(json.objects || []);
  } catch (e) {
    if (seq !== loadSeq) return;
    error.value = e.message;
  } finally {
    if (seq === loadSeq) loading.value = false;
  }
}

/** 追加加载下一页搜索结果。 */
async function loadMoreSearch() {
  if (!searchHasMore.value || loading.value) return;
  searchOffset.value += SEARCH_PAGE_SIZE;
  await load(prefix.value, undefined, true);
}

/** 应用搜索关键词并重新加载列表。 */
function applySearch() {
  const next = searchDraft.value.trim();
  if (next === searchQuery.value && !sortBy.value) return;
  searchQuery.value = next;
  cursorStack.value = [];
  load(prefix.value);
}

/** 清除搜索条件并恢复目录浏览。 */
function clearSearch() {
  clearTimeout(searchTimer);
  searchDraft.value = '';
  searchQuery.value = '';
  sortBy.value = '';
  order.value = 'asc';
  cursorStack.value = [];
  load(prefix.value);
}

/** 应用排序字段并重新加载列表。 */
function applySort() {
  cursorStack.value = [];
  load(prefix.value);
}

/** 切换升序/降序并重新加载列表。 */
function toggleSortOrder() {
  order.value = order.value === 'asc' ? 'desc' : 'asc';
  applySort();
}

/** 在列表与大图标视图之间切换并持久化。 */
function toggleViewMode() {
  viewMode.value = viewMode.value === 'list' ? 'grid' : 'list';
  try {
    localStorage.setItem(VIEW_MODE_KEY, viewMode.value);
  } catch {
    // 隐私模式下忽略存储失败，不影响当前会话切换。
  }
}

watch(searchDraft, () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(applySearch, 350);
});

/** 调用域名检测接口并返回结果。 */
async function fetchDomainCheckResult(params) {
  params.set('checkDomains', '1');
  const res = await fetch(`/api/objects?${params.toString()}`);
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(t('domainCheckApiUnavailable'));
  }
  const json = await res.json();
  if (!res.ok) throw new Error(apiError(json.error, 'domainCheckFailed'));
  return json;
}

/** 列表加载后自动执行自定义域名健康检查。 */
async function runBackgroundDomainCheck() {
  if (!currentBucket.value) return;
  const seq = ++backgroundCheckSeq;
  const params = new URLSearchParams({ bucket: currentBucket.value });
  try {
    const json = await fetchDomainCheckResult(params);
    if (seq !== backgroundCheckSeq) return;
    const results = json.results || [];
    if (results.length === 0) return;
    const failed = results.filter((item) => !item.ok);
    if (failed.length === 0) {
      message.success(t('domainBackgroundOk'));
    } else {
      message.error(t('domainBackgroundFail', { domains: failed.map((item) => item.domain).join(', ') }));
    }
  } catch {
    return;
  }
}

/** 加载存储桶列表与对象数量统计。 */
async function loadBuckets() {
  const res = await fetch('/api/buckets?stats=1');
  const json = await res.json();
  if (!res.ok) throw new Error(apiError(json.error, 'listFailed'));
  buckets.value = json.buckets || [];
  bucketStats.value = json.bucketStats || {};
  accountId.value = json.accountId || '';
  bucketRestricted.value = Boolean(json.restricted);
  return json;
}

/** 刷新当前目录或搜索结果。 */
async function refreshList() {
  await load(prefix.value);
  // runBackgroundDomainCheck();
}

/** 切换当前目录前缀，必要时退出搜索模式。 */
function setPrefix(p) {
  showBucketMenu.value = false;
  // 进入目录时退出全桶搜索，避免搜索结果与实际目录层级混淆。
  if (searchQuery.value) {
    clearTimeout(searchTimer);
    searchDraft.value = '';
    searchQuery.value = '';
  }
  const changed = prefix.value !== p;
  prefix.value = p;
  const query = {
    ...route.query,
    bucket: currentBucket.value || undefined,
    prefix: p || undefined,
  };
  if (changed) router.push({ query });
  else router.replace({ query });
}

watch(prefix, (p) => {
  cursorStack.value = [];
  load(p);
});

watch(
  () => [route.query.bucket, route.query.prefix],
  ([bucket, p]) => {
    if (!buckets.value.length) return;
    const nextBucket =
      typeof bucket === 'string' && buckets.value.includes(bucket)
        ? bucket
        : currentBucket.value;
    const nextPrefix = typeof p === 'string' ? p : '';
    const bucketChanged = nextBucket !== currentBucket.value;
    const prefixChanged = nextPrefix !== prefix.value;
    if (bucketChanged) currentBucket.value = nextBucket;
    if (prefixChanged) prefix.value = nextPrefix;
    else if (bucketChanged) load(prefix.value);
  }
);

/** 切换当前存储桶并重新加载列表。 */
async function switchBucket(name) {
  showBucketMenu.value = false;
  if (name === currentBucket.value) return;
  currentBucket.value = name;
  setPrefix('');
  if (prefix.value === '') {
    await load('');
    // runBackgroundDomainCheck();
  }
}

/** 弹窗创建新存储桶。 */
function handleCreateBucket() {
  const inputValue = ref('');
  dialog.create({
    title: t('createBucket'),
    content: () =>
      h(NInput, {
        value: inputValue.value,
        autofocus: true,
        placeholder: t('bucketNamePlaceholder'),
        'onUpdate:value': (v) => {
          inputValue.value = v;
        },
      }),
    positiveText: t('confirm'),
    negativeText: t('cancel'),
    onPositiveClick: async () => {
      const name = inputValue.value.trim().toLowerCase();
      if (!name) return true;
      try {
        const res = await fetch('/api/buckets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(apiError(json.error, 'createBucketFailed'));
        message.success(t('createBucketSuccess'));
        await loadBuckets();
        await switchBucket(name);
      } catch (e) {
        message.error(e.message);
      }
    },
  });
}

/** 二次确认后删除空存储桶。 */
function handleDeleteBucket(name) {
  const d = dialog.warning({
    title: t('deleteBucketTitle'),
    content: t('confirmDeleteBucket', { name }),
    positiveText: t('confirm'),
    negativeText: t('cancel'),
    onPositiveClick: async () => {
      d.loading = true;
      d.negativeButtonProps = { disabled: true };
      try {
        const res = await fetch('/api/buckets', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(apiError(json.error, 'deleteBucketFailed'));
        d.destroy();
        message.success(t('deleteBucketSuccess'));
        await loadBuckets();
        if (currentBucket.value === name) {
          const next = buckets.value[0] || '';
          currentBucket.value = '';
          if (next) await switchBucket(next);
          else error.value = t('noBucket');
        }
      } catch (e) {
        d.loading = false;
        d.negativeButtonProps = { disabled: false };
        message.error(e.message);
      }
    },
  });
}

const BUCKET_CORS_METHODS = ['GET', 'PUT', 'POST', 'DELETE', 'HEAD'];

/** 打开桶配置弹窗，管理 CORS 与生命周期规则。 */
async function openBucketSettings(name) {
  showBucketMenu.value = false;
  const state = reactive({ tab: 'cors', loading: true, saving: false, cors: [], lifecycle: [] });

  /** 按当前 Tab 读取桶 CORS 或生命周期配置。 */
  async function loadConfig(tab) {
    state.loading = true;
    try {
      const params = new URLSearchParams({ bucket: name, config: tab });
      const res = await fetch(`/api/buckets?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(apiError(json.error, 'bucketSettingsFailed'));
      if (tab === 'cors') {
        state.cors = (json.rules || []).map((rule) => ({
          allowedOrigins: (rule.allowedOrigins || []).join(', '),
          allowedMethods: [...(rule.allowedMethods || [])],
          allowedHeaders: (rule.allowedHeaders || []).join(', '),
          exposeHeaders: (rule.exposeHeaders || []).join(', '),
          maxAgeSeconds: String(rule.maxAgeSeconds ?? 3600),
        }));
      } else {
        state.lifecycle = (json.rules || []).map((rule) => ({
          id: rule.id || '',
          status: rule.status || 'Enabled',
          prefix: rule.prefix || '',
          days: String(rule.days ?? 30),
        }));
      }
    } catch (e) {
      message.error(e.message);
    } finally {
      state.loading = false;
    }
  }

  /** 切换配置类型并加载对应规则。 */
  function switchTab(tab) {
    if (state.tab === tab) return;
    state.tab = tab;
    loadConfig(tab);
  }

  /** 把逗号或换行分隔的输入拆成字符串数组。 */
  function splitList(value) {
    return String(value || '')
      .split(/[\n,]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  /** 构造配置弹窗中的一行表单字段。 */
  function field(label, node) {
    return h(
      'div',
      { style: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' } },
      [
        h(
          'span',
          { style: { width: '96px', flexShrink: '0', fontSize: '12px', color: '#64748b' } },
          label
        ),
        node,
      ]
    );
  }

  const inputStyle = { flex: '1', minWidth: '0', border: '1px solid #e2e8f0', borderRadius: '7px', padding: '7px 9px', fontSize: '13px' };

  /** 构造单条 CORS 或生命周期规则卡片。 */
  function ruleCard(rule, index) {
    const isCors = state.tab === 'cors';
    const children = [
      h(
        'button',
        {
          type: 'button',
          style: { marginLeft: 'auto', border: 'none', background: 'none', color: '#dc2626', cursor: 'pointer' },
          onClick: () => state[state.tab].splice(index, 1),
        },
        t('removeRule')
      ),
    ];
    if (isCors) {
      children.push(
        field(t('allowedOrigins'), h('input', {
          value: rule.allowedOrigins,
          style: inputStyle,
          placeholder: t('originsPlaceholder'),
          onInput: (e) => { rule.allowedOrigins = e.target.value; },
        })),
        field(t('allowedMethods'), h(
          'div',
          { style: { display: 'flex', gap: '10px', flexWrap: 'wrap' } },
          BUCKET_CORS_METHODS.map((method) =>
            h(NCheckbox, {
              checked: rule.allowedMethods.includes(method),
              'onUpdate:checked': (checked) => {
                rule.allowedMethods = checked
                  ? [...rule.allowedMethods, method]
                  : rule.allowedMethods.filter((item) => item !== method);
              },
            }, { default: () => method })
          )
        )),
        field(t('allowedHeaders'), h('input', {
          value: rule.allowedHeaders,
          style: inputStyle,
          placeholder: t('headersPlaceholder'),
          onInput: (e) => { rule.allowedHeaders = e.target.value; },
        })),
        field(t('maxAgeSeconds'), h('input', {
          value: rule.maxAgeSeconds,
          style: inputStyle,
          onInput: (e) => { rule.maxAgeSeconds = e.target.value; },
        }))
      );
    } else {
      children.push(
        field(t('ruleId'), h('input', {
          value: rule.id,
          style: inputStyle,
          placeholder: t('ruleIdPlaceholder'),
          onInput: (e) => { rule.id = e.target.value; },
        })),
        field(t('rulePrefix'), h('input', {
          value: rule.prefix,
          style: inputStyle,
          placeholder: t('prefixPlaceholder'),
          onInput: (e) => { rule.prefix = e.target.value; },
        })),
        field(t('expireDays'), h('input', {
          value: rule.days,
          style: inputStyle,
          onInput: (e) => { rule.days = e.target.value; },
        })),
        field(t('ruleStatus'), h('select', {
          value: rule.status,
          style: inputStyle,
          onChange: (e) => { rule.status = e.target.value; },
        }, [
          h('option', { value: 'Enabled' }, t('enabled')),
          h('option', { value: 'Disabled' }, t('disabled')),
        ]))
      );
    }
    return h(
      'div',
      { key: `${state.tab}-${index}`, style: { border: '1px solid #e2e8f0', borderRadius: '10px', padding: '12px', marginBottom: '10px' } },
      children
    );
  }

  /** 构造配置弹窗的 Tab 按钮。 */
  function tabButton(label, tab) {
    return h(
      'button',
      {
        type: 'button',
        onClick: () => switchTab(tab),
        style: {
          border: 'none',
          borderRadius: '8px',
          padding: '7px 14px',
          fontSize: '12px',
          fontWeight: '600',
          cursor: 'pointer',
          background: state.tab === tab ? '#f38020' : '#f1f5f9',
          color: state.tab === tab ? '#fff' : '#475569',
        },
      },
      label
    );
  }

  /** 向当前配置类型追加一条空白规则。 */
  const addRule = () => {
    if (state.tab === 'cors') {
      state.cors.push({ allowedOrigins: '*', allowedMethods: ['GET'], allowedHeaders: '*', exposeHeaders: '', maxAgeSeconds: '3600' });
    } else {
      state.lifecycle.push({ id: `rule-${Date.now()}`, status: 'Enabled', prefix: '', days: '30' });
    }
  };

  /** 删除当前类型的全部桶配置。 */
  const deleteConfig = async () => {
    state.saving = true;
    try {
      const res = await fetch('/api/buckets', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: state.tab, bucket: name }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(apiError(json.error, 'bucketSettingsFailed'));
      state[state.tab] = [];
      message.success(t('bucketConfigDeleted'));
    } catch (e) {
      message.error(e.message);
    } finally {
      state.saving = false;
    }
  };

  /** 渲染当前弹窗内容。 */
  const content = () =>
    h('div', { style: { maxHeight: '55vh', overflowY: 'auto' } }, [
      h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' } }, [
        tabButton(t('corsSettings'), 'cors'),
        tabButton(t('lifecycleSettings'), 'lifecycle'),
        h('span', { style: { marginLeft: 'auto', fontSize: '12px', color: '#94a3b8' } }, name),
      ]),
      h('div', { style: { fontSize: '11px', color: '#94a3b8', marginBottom: '12px' } },
        state.tab === 'cors' ? t('corsHint') : t('lifecycleHint')),
      state.loading
        ? h('div', { style: { padding: '18px', color: '#94a3b8', textAlign: 'center' } }, t('loading'))
        : h('div', null, [
            ...state[state.tab].map((rule, index) => ruleCard(rule, index)),
            state[state.tab].length === 0
              ? h('div', { style: { color: '#94a3b8', fontSize: '13px', padding: '10px 0' } }, t('noRules'))
              : null,
            h('div', { style: { display: 'flex', gap: '8px' } }, [
              h('button', {
                type: 'button',
                onClick: addRule,
                style: { border: '1px dashed #f38020', borderRadius: '8px', background: '#fff7ed', color: '#c2410c', padding: '7px 14px', fontSize: '12px', cursor: 'pointer' },
              }, t('addRule')),
              h('button', {
                type: 'button',
                disabled: state.saving,
                onClick: deleteConfig,
                style: { border: '1px solid #fecaca', borderRadius: '8px', background: '#fff', color: '#dc2626', padding: '7px 14px', fontSize: '12px', cursor: 'pointer' },
              }, t('deleteConfig')),
            ]),
          ]),
    ]);

  await loadConfig('cors');
  dialog.create({
    title: t('bucketSettings'),
    content,
    positiveText: t('save'),
    negativeText: t('cancel'),
    onPositiveClick: async () => {
      const rules = state.tab === 'cors'
        ? state.cors.map((rule) => ({
            allowedOrigins: splitList(rule.allowedOrigins),
            allowedMethods: rule.allowedMethods,
            allowedHeaders: splitList(rule.allowedHeaders),
            exposeHeaders: splitList(rule.exposeHeaders),
            maxAgeSeconds: Number(rule.maxAgeSeconds) || 3600,
          }))
        : state.lifecycle.map((rule) => ({
            id: rule.id,
            status: rule.status,
            prefix: rule.prefix,
            days: Number(rule.days) || 0,
          }));
      if (!rules.length) {
        message.warning(t('noRulesToSave'));
        return false;
      }
      state.saving = true;
      try {
        const res = await fetch('/api/buckets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: state.tab, bucket: name, rules }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(apiError(json.error, 'bucketSettingsFailed'));
        message.success(t('bucketConfigSaved'));
        return true;
      } catch (e) {
        message.error(e.message);
        return false;
      } finally {
        state.saving = false;
      }
    },
  });
}

onMounted(async () => {
  document.addEventListener('click', onDocumentClick);
  window.addEventListener('beforeunload', onBeforeUnload);
  try {
    await loadBuckets();
    const queryBucket = route.query.bucket;
    const queryPrefix = route.query.prefix;
    if (buckets.value.length) {
      currentBucket.value = queryBucket && buckets.value.includes(queryBucket)
        ? queryBucket
        : buckets.value[0];
      if (typeof queryPrefix === 'string') prefix.value = queryPrefix;
      router.replace({
        query: {
          ...route.query,
          bucket: currentBucket.value,
          prefix: typeof queryPrefix === 'string' && queryPrefix ? queryPrefix : undefined,
        },
      });
      await load(prefix.value);
      // runBackgroundDomainCheck();
    } else {
      error.value = t('noBucket');
    }
  } catch (e) {
    error.value = e.message;
  } finally {
    booting.value = false;
  }
});

onUnmounted(() => {
  document.removeEventListener('click', onDocumentClick);
  window.removeEventListener('beforeunload', onBeforeUnload);
  thumbObserver?.disconnect();
  clearTimeout(listRefreshTimer);
});

/** 进入指定文件夹。 */
function enterFolder(folder) {
  setPrefix(folder);
}

/** 打开对象详情路由。 */
function openDetail(key) {
  const params = new URLSearchParams({
    bucket: currentBucket.value,
    key,
    prefix: prefix.value,
  });
  window.open(`/detail?${params.toString()}`, '_blank', 'noopener');
}

/** 弹窗创建文件夹并检查同名冲突。 */
function handleCreateFolder() {
  const inputValue = ref('');
  dialog.create({
    title: t('addFolder'),
    content: () =>
      h(NInput, {
        value: inputValue.value,
        autofocus: true,
        placeholder: t('folderNamePlaceholder'),
        'onUpdate:value': (v) => {
          inputValue.value = v;
        },
      }),
    positiveText: t('confirm'),
    negativeText: t('cancel'),
    onPositiveClick: async () => {
      const name = inputValue.value.trim();
      if (!name) return true;
      try {
        const res = await fetch('/api/objects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bucket: currentBucket.value, prefix: prefix.value, name }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(apiError(json.error, 'createFolderFailed'));
        message.success(t('createFolderSuccess'));
        await load(prefix.value);
      } catch (e) {
        message.error(e.message);
      }
    },
  });
}

/** 二次确认后删除空文件夹。 */
function handleDeleteFolder(folder) {
  const d = dialog.warning({
    title: t('deleteFolderTitle'),
    content: t('confirmDeleteFolder', { name: displayName(folder) }),
    positiveText: t('confirm'),
    negativeText: t('cancel'),
    onPositiveClick: async () => {
      d.negativeButtonProps = { disabled: true };
      d.loading = true;
      const loadingMsg = message.loading(t('deleting'), { duration: 0 });
      try {
        const res = await fetch('/api/objects', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bucket: currentBucket.value, prefix: folder }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(apiError(data.error, 'deleteFailed'));
        loadingMsg.destroy();
        d.destroy();
        if (data.remains) message.warning(t('folderChangedDuringDelete'));
        else message.success(t('deleteSuccess'));
        await load(prefix.value);
      } catch (e) {
        loadingMsg.destroy();
        d.loading = false;
        d.negativeButtonProps = { disabled: false };
        message.error(e.message);
      }
    },
  });
}

/** 返回上一级目录。 */
function goUp() {
  const current = prefix.value.replace(/\/$/, '');
  const lastSlash = current.lastIndexOf('/');
  setPrefix(lastSlash >= 0 ? current.slice(0, lastSlash + 1) : '');
}

/** 加载下一页对象。 */
function nextPage() {
  if (!data.value.cursor) return;
  cursorStack.value = [...cursorStack.value, ''];
  load(prefix.value, data.value.cursor);
}

/** 返回上一页对象。 */
function prevPage() {
  if (!cursorStack.value.length) return;
  const stack = [...cursorStack.value];
  stack.pop();
  cursorStack.value = stack;
  load(prefix.value, stack[stack.length - 1]);
}

/** 把上传任务状态转换为本地化文案。 */
function uploadStatusText(item) {
  if (item.status === 'pending') return t('uploadStatusPending');
  if (item.status === 'signing') return t('uploadStatusSigning');
  if (item.status === 'uploading') return t('uploadStatusUploading');
  if (item.status === 'paused') return t('uploadStatusPaused');
  if (item.status === 'cancelled') return t('uploadStatusCancelled');
  if (item.status === 'success') return t('uploadStatusSuccess');
  return item.error || t('uploadStatusFailed');
}

/** 移除单个上传任务并清理服务端分片。 */
function removeUpload(id) {
  const item = uploadQueue.value.find((entry) => entry.id === id);
  if (item?.uploadId) {
    callPresign({
      bucket: item.bucket,
      key: item.key,
      operation: 'abortMultipart',
      uploadId: item.uploadId,
    }).catch(() => {});
  }
  uploadControllers.get(id)?.abort();
  uploadControllers.delete(id);
  uploadFiles.delete(id);
  uploadQueue.value = uploadQueue.value.filter((entry) => entry.id !== id);
  saveTasks(uploadQueue.value);
}

/** 清除已结束的上传任务。 */
function clearFinishedUploads() {
  const finishedIds = uploadQueue.value
    .filter((item) => ['success', 'error', 'cancelled'].includes(item.status))
    .map((item) => item.id);
  finishedIds.forEach((id) => {
    const item = uploadQueue.value.find((entry) => entry.id === id);
    if (item?.uploadId) {
      callPresign({
        bucket: item.bucket,
        key: item.key,
        operation: 'abortMultipart',
        uploadId: item.uploadId,
      }).catch(() => {});
    }
    uploadControllers.delete(id);
    uploadFiles.delete(id);
  });
  uploadQueue.value = uploadQueue.value.filter((item) => !finishedIds.includes(item.id));
  saveTasks(uploadQueue.value);
}

/** 调用预签名接口并统一处理错误。 */
async function callPresign(payload) {
  let res;
  try {
    res = await fetch('/api/presign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(t('networkError'));
  }
  const json = await res.json();
  if (!res.ok) throw new Error(apiError(json.error, 'uploadSignFailed'));
  return json;
}

/** 用 XHR 上传分片并上报进度，支持中止。 */
function putBlobWithProgress(url, blob, item, completedBytes, controller, contentType) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url, true);
    xhr.setRequestHeader('Content-Type', contentType || 'application/octet-stream');
    /** 响应外部中止信号，中断当前 XHR。 */
    const onAbort = () => xhr.abort();
    controller.signal.addEventListener('abort', onAbort, { once: true });
    /** 上传结束后移除中止监听，避免重复触发。 */
    const cleanup = () => controller.signal.removeEventListener('abort', onAbort);

    // 以 600ms 滑动窗口估算实时速度，兼顾平滑与响应性。
    let lastLoaded = 0;
    let lastTime = performance.now();
    xhr.upload.onprogress = (e) => {
      if (!e.lengthComputable) return;
      item.progress = Math.min(
        99,
        Math.max(0, Math.round(((completedBytes + e.loaded) / item.size) * 100))
      );
      const now = performance.now();
      const elapsed = now - lastTime;
      if (elapsed >= 600) {
        item.speed = Math.max(0, Math.round(((e.loaded - lastLoaded) / elapsed) * 1000));
        lastLoaded = e.loaded;
        lastTime = now;
      }
    };
    xhr.onload = () => {
      cleanup();
      item.speed = 0;
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve({ etag: xhr.getResponseHeader('ETag') || '' });
      } else {
        reject(new Error(t('uploadFailed', { name: item.name, status: xhr.status })));
      }
    };
    xhr.onerror = () => {
      cleanup();
      item.speed = 0;
      reject(new Error(t('uploadCorsFailed', { name: item.name })));
    };
    xhr.onabort = () => {
      cleanup();
      item.speed = 0;
      reject(new DOMException('Aborted', 'AbortError'));
    };
    xhr.send(blob);
  });
}

/** 有文件上传成功后防抖刷新当前目录，避免逐个文件触发大量列表请求。 */
function scheduleListRefresh(bucket, targetPrefix) {
  if (bucket !== currentBucket.value || targetPrefix !== prefix.value) return;
  clearTimeout(listRefreshTimer);
  listRefreshTimer = setTimeout(() => load(prefix.value), 350);
}

/** 执行单个文件上传，按大小选择单次 PUT 或分片上传。 */
async function uploadOne(file, item) {
  const bucket = item.bucket;
  const key = item.key;
  const controller = new AbortController();
  uploadControllers.set(item.id, controller);
  item.error = '';
  let partSize = item.partSize || LEGACY_MULTIPART_PART_SIZE;

  try {
    if (file.size > MULTIPART_THRESHOLD) {
      if (!item.uploadId) {
        const created = await callPresign({
          bucket,
          key,
          operation: 'createMultipart',
          contentType: file.type || 'application/octet-stream',
        });
        item.uploadId = created.uploadId;
        partSize = computePartSize(file.size);
        item.partSize = partSize;
        item.parts = [];
        item.completedBytes = 0;
      }
      const totalParts = Math.ceil(file.size / partSize);
      for (let partNumber = 1; partNumber <= totalParts; partNumber += 1) {
        if (controller.signal.aborted) throw new DOMException('Aborted', 'AbortError');
        if (item.parts.some((part) => part.partNumber === partNumber)) continue;
        const start = (partNumber - 1) * partSize;
        const end = Math.min(start + partSize, file.size);
        const blob = file.slice(start, end);
        item.status = 'uploading';
        const signed = await callPresign({
          bucket,
          key,
          operation: 'uploadPart',
          uploadId: item.uploadId,
          partNumber,
        });
        const { etag } = await putBlobWithProgress(
          signed.url,
          blob,
          item,
          start,
          controller,
          'application/octet-stream'
        );
        item.parts.push({ partNumber, etag });
        item.completedBytes += blob.size;
      }
      if (controller.signal.aborted) throw new DOMException('Aborted', 'AbortError');
      item.status = 'signing';
      await callPresign({
        bucket,
        key,
        operation: 'completeMultipart',
        uploadId: item.uploadId,
        parts: item.parts,
      });
      item.uploadId = '';
    } else {
      item.status = 'signing';
      const signed = await callPresign({
        bucket,
        key,
        operation: 'put',
        contentType: file.type || 'application/octet-stream',
      });
      if (controller.signal.aborted) throw new DOMException('Aborted', 'AbortError');
      item.status = 'uploading';
      await putBlobWithProgress(
        signed.url,
        file,
        item,
        0,
        controller,
        file.type || 'application/octet-stream'
      );
    }
    item.progress = 100;
    item.status = 'success';
    // 单个文件上传成功即防抖刷新列表，让用户不必等待整批全部完成。
    scheduleListRefresh(item.bucket, item.targetPrefix);
  } catch (e) {
    if (e?.name === 'AbortError') {
      if (item.status !== 'cancelled') item.status = 'paused';
      return;
    }
    item.status = 'error';
    item.error = e.message;
    throw e;
  } finally {
    if (uploadControllers.get(item.id) === controller) uploadControllers.delete(item.id);
  }
}

/** 防抖写入上传任务元数据。 */
function persistUploadsSoon() {
  clearTimeout(persistTimer);
  persistTimer = setTimeout(() => saveTasks(uploadQueue.value), 250);
}

// 任务状态/progress 变化后防抖落盘，避免每个进度事件都写 localStorage。
watch(uploadQueue, persistUploadsSoon, { deep: true });

/** 刷新后通过 ListParts 校准已上传分片。 */
async function reconcileParts(item) {
  if (!item.uploadId) return true;
  try {
    const json = await callPresign({
      bucket: item.bucket,
      key: item.key,
      operation: 'listParts',
      uploadId: item.uploadId,
    });
    item.parts = (json.parts || []).map((part) => ({
      partNumber: part.partNumber,
      etag: part.etag,
    }));
    item.completedBytes = (json.parts || []).reduce((sum, part) => sum + (part.size || 0), 0);
  } catch {
    // 服务端分片任务可能已过期，清空后从头重传。
    item.uploadId = '';
    item.parts = [];
    item.completedBytes = 0;
  }
  return true;
}

/** 用重新选择的文件恢复指定上传任务。 */
async function resumeWithFile(item, file) {
  uploadFiles.set(item.id, file);
  await reconcileParts(item);
  item.status = 'pending';
  item.error = '';
  persistUploadsSoon();
  try {
    await uploadOne(file, item);
    return true;
  } catch (e) {
    message.error(e.message);
    return false;
  }
}

/** 为待恢复任务匹配用户重新选择的文件。 */
async function handleResumePick(event) {
  const files = Array.from(event.target.files || []);
  event.target.value = '';
  if (!files.length) return;
  const targets = resumeTargetId.value
    ? uploadQueue.value.filter((item) => item.id === resumeTargetId.value)
    : resumableTasks.value;
  resumeTargetId.value = null;
  let matched = 0;
  for (const item of targets) {
    const original = files.find((candidate) => matchFile(item, candidate));
    if (!original) continue;
    matched += 1;
    let file = original;
    if (item.compressed) {
      const out = await compressImage(original, compressSettings.value);
      if (out) file = out.file;
    }
    await resumeWithFile(item, file);
  }
  if (matched === 0) message.error(t('resumeFileNotMatched'));
}

/** 暂停上传，中断当前 XHR 但保留分片进度。 */
function pauseUpload(id) {
  const item = uploadQueue.value.find((entry) => entry.id === id);
  if (!item || !['uploading', 'signing'].includes(item.status)) return;
  item.status = 'paused';
  uploadControllers.get(id)?.abort();
}

/** 取消上传并清理服务端分片任务。 */
function cancelUpload(id) {
  const item = uploadQueue.value.find((entry) => entry.id === id);
  if (!item) return;
  item.status = 'cancelled';
  item.error = '';
  uploadControllers.get(id)?.abort();
  if (item.uploadId) {
    callPresign({
      bucket: item.bucket,
      key: item.key,
      operation: 'abortMultipart',
      uploadId: item.uploadId,
    }).catch(() => {});
    item.uploadId = '';
    item.parts = [];
    item.completedBytes = 0;
  }
}

/** 继续上传；文件丢失时打开选择器。 */
async function resumeUpload(id) {
  const item = uploadQueue.value.find((entry) => entry.id === id);
  const file = uploadFiles.get(id);
  if (!item) return;
  if (!file) {
    // 刷新后 File 对象丢失：让用户重新选择原文件，再按元数据匹配续传。
    resumeTargetId.value = id;
    resumeInputRef.value?.click();
    return;
  }
  if (!['paused', 'error', 'cancelled'].includes(item.status)) return;
  item.status = 'pending';
  item.error = '';
  try {
    await uploadOne(file, item);
  } catch (e) {
    message.error(e.message);
  }
}

/** 重试失败任务；文件丢失时打开选择器。 */
async function retryUpload(id) {
  const item = uploadQueue.value.find((entry) => entry.id === id);
  const file = uploadFiles.get(id);
  if (!item) return;
  if (!file) {
    resumeTargetId.value = id;
    resumeInputRef.value?.click();
    return;
  }
  item.status = 'pending';
  item.progress = 0;
  item.error = '';
  item.uploadId = '';
  item.parts = [];
  item.completedBytes = 0;
  try {
    await uploadOne(file, item);
  } catch (e) {
    message.error(e.message);
  }
}

/** 批量检查目标前缀下是否存在同名文件。 */
async function findExistingFiles(bucket, targetPrefix, files) {
  const keys = files.map((file) => targetPrefix + file.name);
  let res;
  try {
    res = await fetch('/api/objects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bucket, checkKeys: keys }),
    });
  } catch {
    throw new Error(t('uploadCheckFailed'));
  }
  const json = await res.json();
  if (!res.ok) throw new Error(apiError(json.error, 'uploadCheckFailed'));
  const existing = new Set(json.existing || []);
  return files.filter((file) => existing.has(targetPrefix + file.name)).map((file) => file.name);
}

/** 检查单个目标 key 是否已存在。 */
async function checkKeyExists(bucket, key) {
  const res = await fetch('/api/objects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bucket, checkKeys: [key] }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(apiError(json.error, 'uploadCheckFailed'));
  return (json.existing || []).includes(key);
}

/** 列出目标前缀下会造成覆盖的冲突项。 */
async function listPrefixConflicts(bucket, prefix) {
  const params = new URLSearchParams({ bucket, prefix });
  const res = await fetch(`/api/objects?${params.toString()}`);
  const json = await res.json();
  if (!res.ok) throw new Error(apiError(json.error, 'listFailed'));

  const conflicts = [];
  if (json.marker) conflicts.push(prefix.split('/').filter(Boolean).pop() + '/');
  conflicts.push(...(json.folders || []).map((item) => item.slice(prefix.length) || item));
  conflicts.push(
    ...(json.objects || []).map((item) => (item.key ? item.key.slice(prefix.length) : item))
  );
  return conflicts;
}

/** 封装通用二次确认弹窗。 */
function confirmDialog(title, content) {
  return new Promise((resolve) => {
    dialog.warning({
      title,
      content,
      positiveText: t('confirm'),
      negativeText: t('cancel'),
      onPositiveClick: () => resolve(true),
      onNegativeClick: () => resolve(false),
      onClose: () => resolve(false),
      onMaskClick: () => resolve(false),
      onEsc: () => resolve(false),
      onAfterLeave: () => resolve(false),
    });
  });
}

/** 覆盖上传前的专用确认弹窗。 */
function confirmOverwrite(names) {
  return confirmDialog(t('overwriteTitle'), t('overwriteConfirm', { names: names.join(', ') }));
}

/** 以固定并发度执行任务列表，避免一次发起过多 XHR 拖垮浏览器。 */
async function runWithConcurrency(tasks, limit) {
  const results = new Array(tasks.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, tasks.length) }, async () => {
    while (cursor < tasks.length) {
      const index = cursor++;
      try {
        results[index] = { status: 'fulfilled', value: await tasks[index]() };
      } catch (e) {
        results[index] = { status: 'rejected', reason: e };
      }
    }
  });
  await Promise.all(workers);
  return results;
}

/** 打开本地图片压缩设置弹窗。 */
function openCompressionSettings() {
  const state = reactive({ ...compressSettings.value });
  const sizes = [0, 1920, 1280, 800];
  const formats = ['auto', 'image/jpeg', 'image/png', 'image/webp', 'image/avif'];
  dialog.create({
    title: t('imageCompression'),
    content: () =>
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '13px' } }, [
        h('div', { style: { color: '#64748b', fontSize: '12px', lineHeight: '1.5' } }, t('imageCompressionHint')),
        h('label', { style: { display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' } }, [
          h(NCheckbox, {
            checked: state.enabled,
            'onUpdate:checked': (v) => { state.enabled = v; },
          }),
          t('compressEnabled'),
        ]),
        h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px' } }, [
          h('span', { style: { width: '72px', flexShrink: '0' } }, t('compressFormat')),
          h(
            'select',
            {
              value: state.format,
              onChange: (e) => { state.format = e.target.value; },
              style: { flex: '1', padding: '6px 8px', borderRadius: '8px', border: '1px solid #e2e8f0' },
            },
            formats.map((f) =>
              h('option', { value: f }, f === 'auto' ? t('compressFormatAuto') : f.split('/')[1].toUpperCase())
            )
          ),
        ]),
        h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px' } }, [
          h('span', { style: { width: '72px', flexShrink: '0' } }, t('compressQuality')),
          h('input', {
            type: 'range',
            min: '0.3',
            max: '1',
            step: '0.05',
            value: String(state.quality),
            onInput: (e) => { state.quality = Number(e.target.value); },
            style: { flex: '1' },
          }),
          h('span', { style: { width: '40px', textAlign: 'right' } }, `${Math.round(state.quality * 100)}%`),
        ]),
        h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px' } }, [
          h('span', { style: { width: '72px', flexShrink: '0' } }, t('compressMaxSize')),
          h(
            'select',
            {
              value: String(state.maxDimension),
              onChange: (e) => { state.maxDimension = Number(e.target.value); },
              style: { flex: '1', padding: '6px 8px', borderRadius: '8px', border: '1px solid #e2e8f0' },
            },
            sizes.map((s) => h('option', { value: String(s) }, s ? `${s}px` : t('compressOriginalSize')))
          ),
        ]),
      ]),
    positiveText: t('save'),
    negativeText: t('cancel'),
    onPositiveClick: () => {
      compressSettings.value = { ...state };
      saveCompressSettings(compressSettings.value);
      if (state.enabled && state.format === 'image/avif') {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        if (!canvas.toDataURL('image/avif').startsWith('data:image/avif')) {
          message.warning(t('imageCompressAvifUnsupported'));
        }
      }
    },
  });
}

/** 上传前按需在浏览器本地压缩图片，返回实际要上传的文件与节省字节数。 */
async function prepareUploadFiles(files) {
  const settings = compressSettings.value;
  if (!settings.enabled) {
    // 未开启压缩时同样返回与 files 等长的 sources，避免后续按下标取原文件信息时越界报错。
    return { files, sources: files.map(() => null), savedBytes: 0, compressedCount: 0 };
  }
  const results = await runWithConcurrency(
    files.map((file) => async () => {
      if (!isCompressibleImage(file)) return { file, savedBytes: 0 };
      const out = await compressImage(file, settings);
      return out
        ? { file: out.file, source: file, savedBytes: out.savedBytes }
        : { file, savedBytes: 0 };
    }),
    MAX_CONCURRENT_UPLOADS
  );
  return results.reduce(
    (acc, result) => {
      const entry = result.status === 'fulfilled' ? result.value : { file: undefined };
      const file = entry.file;
      if (!file) return acc;
      acc.files.push(file);
      acc.sources.push(entry.source || null);
      if (entry.savedBytes > 0) {
        acc.savedBytes += entry.savedBytes;
        acc.compressedCount += 1;
      }
      return acc;
    },
    { files: [], sources: [], savedBytes: 0, compressedCount: 0 }
  );
}

/** 检查同名冲突并把文件加入上传队列。 */
async function startUpload(selectedFiles) {
  if (!selectedFiles.length) return;
  if (selectedFiles.length > MAX_UPLOAD_FILES) {
    message.error(t('uploadTooMany', { count: MAX_UPLOAD_FILES }));
    return;
  }
  const tooLarge = selectedFiles.find((file) => file.size > MAX_UPLOAD_BYTES);
  if (tooLarge) {
    message.error(t('uploadFileTooLarge', { name: tooLarge.name }));
    return;
  }
  const bucket = currentBucket.value;
  const targetPrefix = prefix.value;
  error.value = '';
  uploading.value = true;
  try {
    const prepared = await prepareUploadFiles(selectedFiles);
    const files = prepared.files;
    // sources 与 files 一一对应，缺失时补空数组，避免按下标取原文件信息时报错。
    const sources = prepared.sources || files.map(() => null);
    if (prepared.compressedCount) {
      message.success(t('compressSaved', { count: prepared.compressedCount, saved: formatSize(prepared.savedBytes) }));
    }
    const existing = await findExistingFiles(bucket, targetPrefix, files);
    if (existing.length) {
      const proceed = await confirmOverwrite(existing);
      if (!proceed) return;
    }

    const batch = files.map((file, index) => {
      const id = ++uploadSeq;
      const source = sources[index];
      uploadFiles.set(id, file);
      return reactive({
        id,
        name: file.name,
        size: file.size,
        lastModified: file.lastModified,
        type: file.type || '',
        createdAt: Date.now(),
        progress: 0,
        speed: 0,
        status: 'pending',
        error: '',
        bucket,
        targetPrefix,
        key: targetPrefix + file.name,
        uploadId: '',
        partSize: 0,
        parts: [],
        completedBytes: 0,
        compressed: Boolean(source),
        sourceName: source?.name || '',
        sourceSize: source?.size || 0,
        sourceLastModified: source?.lastModified || 0,
      });
    });
    uploadQueue.value = [...uploadQueue.value, ...batch];
    const results = await runWithConcurrency(
      batch.map((item, index) => () => uploadOne(files[index], item)),
      MAX_CONCURRENT_UPLOADS
    );
    const failed = results.filter((result) => result.status === 'rejected').length;
    if (failed === 0) message.success(t('uploadSuccess'));
    else message.error(t('uploadBatchFailed', { count: failed }));
    // 取消防抖定时器并做一次最终刷新，避免与逐文件刷新重复请求。
    clearTimeout(listRefreshTimer);
    if (prefix.value === targetPrefix) await load(targetPrefix);
  } catch (e) {
    message.error(e.message);
  } finally {
    uploading.value = false;
  }
}

/** 处理文件选择器上传。 */
function handleUpload(event) {
  const files = Array.from(event.target.files || []);
  event.target.value = '';
  startUpload(files);
}

let dragDepth = 0;

/** 拖拽进入时显示上传遮罩。 */
function onDragEnter(event) {
  event.preventDefault();
  dragDepth += 1;
  isDragging.value = true;
}

/** 拖拽离开时隐藏上传遮罩。 */
function onDragLeave(event) {
  event.preventDefault();
  dragDepth = Math.max(0, dragDepth - 1);
  if (dragDepth === 0) isDragging.value = false;
}

/** 拖放文件后进入统一上传流程。 */
function onDrop(event) {
  event.preventDefault();
  dragDepth = 0;
  isDragging.value = false;
  const files = Array.from(event.dataTransfer?.files || []);
  if (files.length) startUpload(files);
}

/** 复制文本到剪贴板并给出反馈。 */
async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const input = document.createElement('textarea');
      input.value = text;
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    message.success(t('copied'));
  } catch {
    message.error(t('copyFailed'));
  }
}

/** 拼接自定义域名与对象 key 生成访问链接。 */
function buildAccessUrl(domain, key) {
  const encodedKey = key.split('/').map(encodeURIComponent).join('/');
  return `${domain.replace(/\/+$/, '')}/${encodedKey}`;
}

/** 请求对象的 S3 预签名访问链接。 */
async function fetchS3Url(key) {
  const res = await fetch('/api/presign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      bucket: currentBucket.value,
      key,
      operation: 'get',
      disposition: 'inline',
    }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(apiError(json.error, 'downloadSignFailed'));
  return json.url;
}

/** 弹窗展示单个链接的二维码。 */
function openQrDialog(url, name) {
  const dataUrl = qrDataUrl(url);
  dialog.create({
    title: t('shareQr'),
    content: () =>
      h('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' } }, [
        h('div', { style: { fontSize: '12px', color: '#64748b', wordBreak: 'break-all', textAlign: 'center' } }, name),
        dataUrl
          ? h('img', {
              src: dataUrl,
              alt: t('shareQr'),
              style: { width: '220px', height: '220px', background: '#fff', padding: '8px', borderRadius: '10px', border: '1px solid #e2e8f0' },
            })
          : h('div', { style: { color: '#dc2626' } }, t('qrTitle')),
        h('div', { style: { fontSize: '11px', color: '#94a3b8', wordBreak: 'break-all', textAlign: 'center' } }, url),
      ]),
    positiveText: t('qrClose'),
    showIcon: false,
  });
}

/** 构造一行可复制/分享的访问链接。 */
function accessLinkRow(tag, url, name) {
  const label = name || url;
  const miniBtn = (title, text, onClick) =>
    h(
      'button',
      {
        type: 'button',
        title,
        'aria-label': title,
        onClick,
        style: {
          flexShrink: '0',
          border: 'none',
          background: 'none',
          color: '#94a3b8',
          cursor: 'pointer',
          fontSize: '12px',
          padding: '2px 4px',
          whiteSpace: 'nowrap',
        },
      },
      text
    );
  return h(
    'div',
    {
      key: `${tag}-${url}`,
      style: {
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '8px',
        padding: '9px 0',
        borderBottom: '1px solid #f1f5f9',
      },
    },
    [
      h('span', { style: { flexShrink: '0', fontSize: '11px', color: '#94a3b8' } }, tag),
      h(
        'a',
        {
          href: url,
          target: '_blank',
          rel: 'noopener',
          style: {
            flex: '1',
            minWidth: '0',
            color: '#f38020',
            fontSize: '13px',
            wordBreak: 'break-all',
            textDecoration: 'none',
          },
        },
        url
      ),
      miniBtn(t('shareQr'), '▣', () => openQrDialog(url, label)),
      miniBtn(t('copyMarkdown'), 'MD', () => copyText(markdownLink(label, url))),
      miniBtn(t('copyHtml'), 'HTML', () => copyText(htmlLink(label, url))),
      miniBtn(t('copyUrl'), '⧉', () => copyText(url)),
    ]
  );
}

/** 构造访问链接弹窗中的分组标题。 */
function sectionTitle(text) {
  return h(
    'div',
    { style: { fontSize: '12px', fontWeight: '700', color: '#475569', margin: '6px 0 2px' } },
    text
  );
}

/** 弹窗展示自定义域名与 S3 预签名链接。 */
async function openAccessLinks(key) {
  const domains = data.value.customDomains || [];
  const loadingMsg = message.loading(t('loading'), { duration: 0 });
  let s3Url = '';
  let s3Error = '';
  try {
    s3Url = await fetchS3Url(key);
  } catch (e) {
    s3Error = e.message;
  } finally {
    loadingMsg.destroy();
  }

  const displayNameText = displayName(key);
  const customRows = domains.length
    ? domains.map((domain) => accessLinkRow(t('linkTagCustomDomain'), buildAccessUrl(domain, key), displayNameText))
    : [h('div', { style: { color: '#94a3b8', fontSize: '13px', padding: '8px 0' } }, t('noCustomDomain'))];

  const s3Rows = s3Url
    ? [accessLinkRow(t('linkTagS3'), s3Url, displayNameText)]
    : [h('div', { style: { color: '#dc2626', fontSize: '12px', padding: '8px 0' } }, s3Error || t('s3LinkFailed'))];

  dialog.create({
    title: t('accessLinks'),
    content: () =>
      h('div', { style: { maxHeight: '50vh', overflowY: 'auto' } }, [
        sectionTitle(t('customDomainSection')),
        ...customRows,
        sectionTitle(t('s3Section')),
        h('div', { style: { fontSize: '11px', color: '#94a3b8', marginBottom: '4px' } }, t('s3LinkHint')),
        ...s3Rows,
      ]),
    positiveText: t('close'),
    showIcon: false,
  });
}

/** 通过隐藏链接触发下载。 */
function triggerDownload(url) {
  const link = document.createElement('a');
  link.href = url;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

/** 把 Blob 保存为本地文件。 */
function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** 请求预签名下载链接并触发下载。 */
async function handleDownload(key) {
  try {
    const res = await fetch('/api/presign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bucket: currentBucket.value,
        key,
        operation: 'get',
        disposition: 'attachment',
      }),
    });
    if (!res.ok) throw new Error(t('downloadSignFailed'));
    const { url } = await res.json();
    triggerDownload(url);
  } catch (e) {
    error.value = e.message;
  }
}

/** 批量获取预签名链接并在浏览器端打包 ZIP。 */
async function handleBatchDownload() {
  const selectedObjects = (data.value.objects || []).filter((item) => selected.value.has(item.key));
  if (selectedObjects.length === 0) return;
  if (selectedObjects.length > MAX_ZIP_FILES) {
    message.error(t('zipTooMany', { count: MAX_ZIP_FILES }));
    return;
  }
  const totalSize = selectedObjects.reduce((sum, item) => sum + (item.size || 0), 0);
  if (totalSize > MAX_ZIP_BYTES) {
    message.error(t('zipTooLarge', { limit: formatSize(MAX_ZIP_BYTES) }));
    return;
  }

  const keys = selectedObjects.map((item) => item.key);
  const targetPrefix = prefix.value;
  let loadingMsg;
  try {
    loadingMsg = message.loading(t('zipPreparing'), { duration: 0 });
    let res;
    try {
      res = await fetch('/api/presign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bucket: currentBucket.value,
          keys,
          operation: 'get',
          disposition: 'inline',
        }),
      });
    } catch {
      throw new Error(t('networkError'));
    }
    let json;
    try {
      json = await res.json();
    } catch {
      throw new Error(t('batchDownloadFailed'));
    }
    if (!res.ok) throw new Error(apiError(json.error, 'batchDownloadFailed'));

    const { default: JSZip } = await import('jszip');
    const zip = new JSZip();
    for (let index = 0; index < keys.length; index += 1) {
      let downloadRes;
      try {
        downloadRes = await fetch(json.urls[index]);
      } catch {
        throw new Error(t('zipCorsFailed'));
      }
      if (!downloadRes.ok) throw new Error(t('zipFetchFailed'));
      let blob;
      try {
        blob = await downloadRes.blob();
      } catch {
        throw new Error(t('zipCorsFailed'));
      }
      const entryName = keys[index].startsWith(targetPrefix)
        ? keys[index].slice(targetPrefix.length)
        : keys[index].split('/').pop();
      zip.file(entryName || keys[index].split('/').pop(), blob);
    }

    const blob = await zip.generateAsync({ type: 'blob' });
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 16);
    triggerBlobDownload(blob, `r2-export-${stamp}.zip`);
    message.success(t('zipSuccess', { count: keys.length }));
  } catch (e) {
    message.error(e.message);
  } finally {
    loadingMsg?.destroy();
  }
}

/** 二次确认后批量删除选中对象。 */
async function handleDelete() {
  if (selected.value.size === 0) return;
  const d = dialog.warning({
    title: t('deleteConfirmTitle'),
    content: t('confirmDelete', { count: selected.value.size }),
    positiveText: t('confirm'),
    negativeText: t('cancel'),
    onPositiveClick: async () => {
      d.negativeButtonProps = { disabled: true };
      d.loading = true;
      const loadingMsg = message.loading(t('deleting'), { duration: 0 });
      try {
        const res = await fetch('/api/objects', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bucket: currentBucket.value, keys: Array.from(selected.value) }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(apiError(json.error, 'deleteFailed'));
        loadingMsg.destroy();
        d.destroy();
        message.success(t('deleteSuccess'));
        await load(prefix.value);
      } catch (e) {
        loadingMsg.destroy();
        d.loading = false;
        d.negativeButtonProps = { disabled: false };
        message.error(e.message);
      }
    },
  });
}

/** 弹窗重命名单个对象。 */
async function handleRename(key) {
  const name = key.split('/').pop() || '';
  const inputValue = ref(name);
  dialog.create({
    title: t('rename'),
    content: () =>
      h(NInput, {
        value: inputValue.value,
        autofocus: true,
        placeholder: t('newName'),
        'onUpdate:value': (v) => {
          inputValue.value = v;
        },
      }),
    positiveText: t('confirm'),
    negativeText: t('cancel'),
    onPositiveClick: async () => {
      const newName = inputValue.value.trim();
      if (!newName || newName === name) return true;
      const destination = key.slice(0, key.length - name.length) + newName;
      try {
        const res = await fetch('/api/objects', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bucket: currentBucket.value, source: key, destination }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(apiError(json.error, 'renameFailed'));
        message.success(t('renameSuccess'));
        await load(prefix.value);
      } catch (e) {
        message.error(e.message);
      }
    },
  });
}

/** 弹窗复制或移动对象到目标 key。 */
function handleCopyMove(key) {
  const inputValue = ref(key);
  const move = ref(false);
  dialog.create({
    title: t('copyMove'),
    content: () =>
      h('div', null, [
        h(NInput, {
          value: inputValue.value,
          autofocus: true,
          placeholder: t('destinationKey'),
          'onUpdate:value': (v) => {
            inputValue.value = v;
          },
        }),
        h(
          NCheckbox,
          {
            checked: move.value,
            style: 'margin-top: 12px',
            'onUpdate:checked': (v) => {
              move.value = v;
            },
          },
          { default: () => t('moveAfterCopy') }
        ),
      ]),
    positiveText: t('confirm'),
    negativeText: t('cancel'),
    onPositiveClick: async () => {
      const destination = inputValue.value.trim();
      if (!destination || destination === key) return true;
      try {
        if (await checkKeyExists(currentBucket.value, destination)) {
          const proceed = await confirmDialog(
            t('overwriteTitle'),
            t('overwriteFileConfirm', { name: destination })
          );
          if (!proceed) return false;
        }
      } catch (e) {
        message.error(e.message);
        return false;
      }
      try {
        const res = await fetch('/api/objects', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bucket: currentBucket.value,
            source: key,
            destination,
            mode: move.value ? 'move' : 'copy',
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(apiError(json.error, 'operationFailed'));
        message.success(move.value ? t('moveSuccess') : t('copySuccess'));
        await load(prefix.value);
      } catch (e) {
        message.error(e.message);
      }
    },
  });
}

/** 弹窗重命名文件夹并提示覆盖冲突。 */
function handleRenameFolder(folder) {
  const currentName = folder.split('/').filter(Boolean).pop() || '';
  // 从完整 key 推导父目录，搜索结果中 prefix 与文件夹层级可能不同。
  const parentPrefix = folder.slice(0, folder.lastIndexOf('/', folder.length - 2) + 1);
  const inputValue = ref(currentName);
  dialog.create({
    title: t('renameFolder'),
    content: () =>
      h(NInput, {
        value: inputValue.value,
        autofocus: true,
        placeholder: t('folderNamePlaceholder'),
        'onUpdate:value': (v) => {
          inputValue.value = v;
        },
      }),
    positiveText: t('confirm'),
    negativeText: t('cancel'),
    onPositiveClick: async () => {
      const newName = inputValue.value.trim();
      if (!newName || newName === currentName) return true;
      if (newName.includes('/') || newName === '.' || newName === '..') {
        message.error(t('errInvalidFolderName'));
        return false;
      }
      const destinationPrefix = parentPrefix + newName + '/';
      try {
        const conflicts = await listPrefixConflicts(currentBucket.value, destinationPrefix);
        if (conflicts.length) {
          const preview = conflicts.slice(0, 5).join(', ') + (conflicts.length > 5 ? '…' : '');
          const proceed = await confirmDialog(
            t('overwriteTitle'),
            t('overwriteFolderConfirm', {
              name: `${newName}/`,
              count: conflicts.length,
              names: preview,
            })
          );
          if (!proceed) return false;
        }
      } catch (e) {
        message.error(e.message);
        return false;
      }
      const progress = message.loading(t('renamingFolderProgress'), { duration: 0 });
      try {
        const res = await fetch('/api/objects', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bucket: currentBucket.value,
            sourcePrefix: folder,
            destinationPrefix,
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(apiError(json.error, 'renameFolderFailed'));
        progress.destroy();
        message.success(t('renameFolderSuccessCount', { count: json.count || 0 }));
        await load(parentPrefix);
      } catch (e) {
        progress.destroy();
        message.error(e.message);
      }
    },
  });
}

/** 切换对象的选中状态。 */
function toggle(key) {
  const next = new Set(selected.value);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  selected.value = next;
}

/** 打开自定义域名健康检测弹窗。 */
function openDomainCheck() {
  const domains = data.value.customDomains || [];
  const state = reactive({
    checking: false,
    results: domains.map((domain) => ({
      domain,
      url: domain,
      status: null,
      ok: null,
      level: null,
      error: '',
      location: '',
    })),
  });

  /** 把域名检测结果转换为本地化状态文案。 */
  function statusText(item) {
    if (state.checking && item.status === null) return t('checking');
    if (item.status === null) return t('domainStatusIdle');
    if (item.error === 'timeout') return t('domainTimeout');
    if (item.error === 'certificate') return t('domainCertError');
    if (item.error === 'dns') return t('domainDnsError');
    if (item.error === 'refused') return t('domainRefused');
    if (item.error === 'network') return t('domainNetworkError');
    if (item.level === 'ok' && item.status === 403) {
      return `${t('domainStatusRootForbidden')} · HTTP 403`;
    }
    if (item.level === 'warn') {
      if (item.status === 404) return `${t('domainStatusNotFound')} · HTTP 404`;
      return `${t('domainStatusWarn')} · HTTP ${item.status}`;
    }
    if (item.level === 'error') return `${t('domainStatusFail')} · HTTP ${item.status}`;
    if (item.status >= 300 && item.status < 400) {
      return `${t('domainStatusRedirect')} · HTTP ${item.status}`;
    }
    return `${t('domainStatusOk')} · HTTP ${item.status}`;
  }

  /** 执行域名检测并更新弹窗结果。 */
  async function runCheck() {
    if (state.checking || state.results.length === 0) return;
    state.checking = true;
    state.results.forEach((item) => {
      item.status = null;
      item.ok = null;
      item.level = null;
      item.error = '';
      item.location = '';
    });
    try {
      const params = new URLSearchParams({ bucket: currentBucket.value });
      const json = await fetchDomainCheckResult(params);
      state.results = json.results;
      const failed = json.results.filter((item) => !item.ok).length;
      if (failed) message.error(t('domainCheckDoneFail', { count: failed }));
      else message.success(t('domainCheckDoneOk'));
    } catch (e) {
      message.error(e.message);
    } finally {
      state.checking = false;
    }
  }

  /** 渲染当前弹窗内容。 */
  const content = () =>
    h('div', { style: { maxHeight: '55vh', overflowY: 'auto' } }, [
      h(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '12px',
          },
        },
        [
          h(
            'span',
            { style: { fontSize: '12px', color: '#64748b' } },
            t('domainCheckHint')
          ),
          h(
            'button',
            {
              type: 'button',
              disabled: state.checking || state.results.length === 0,
              onClick: runCheck,
              style: {
                flexShrink: '0',
                border: 'none',
                borderRadius: '8px',
                padding: '7px 14px',
                background: state.checking ? '#fdba74' : '#f38020',
                color: '#fff',
                fontSize: '12px',
                fontWeight: '600',
                cursor: state.checking ? 'not-allowed' : 'pointer',
                whiteSpace: 'nowrap',
              },
            },
            state.checking ? t('checking') : t('runDomainCheck')
          ),
        ]
      ),
      state.results.length === 0
        ? h('div', { style: { color: '#94a3b8', fontSize: '13px', padding: '8px 0' } }, t('domainNoDomains'))
        : h(
            'div',
            null,
            state.results.map((item) =>
              h(
                'div',
                {
                  key: item.domain,
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '9px 0',
                    borderBottom: '1px solid #f1f5f9',
                  },
                },
                [
                  h(
                    'div',
                    { style: { flex: '1', minWidth: '0' } },
                    [
                      h(
                        'div',
                        { style: { fontSize: '13px', fontWeight: '600', color: '#334155', wordBreak: 'break-all' } },
                        item.domain
                      ),
                      h(
                        'div',
                        { style: { fontSize: '11px', color: '#94a3b8', marginTop: '4px', wordBreak: 'break-all' } },
                        item.url
                      ),
                    ]
                  ),
                  h(
                    'span',
                    {
                      style: {
                        flexShrink: '0',
                        fontSize: '12px',
                        fontWeight: '600',
                        color:
                          item.level === 'ok'
                            ? '#15803d'
                            : item.level === 'warn'
                              ? '#b45309'
                              : item.level === 'error'
                                ? '#dc2626'
                                : '#94a3b8',
                      },
                    },
                    statusText(item)
                  ),
                ]
              )
            )
          ),
    ]);

  dialog.create({
    title: t('domainCheck'),
    content,
    positiveText: t('close'),
    showIcon: false,
  });
}

/** 在新标签页打开 Cloudflare R2 控制台。 */
function openCloudflareConsole() {
  const id = accountId.value;
  const bucket = currentBucket.value;
  if (!id || !bucket) {
    message.warning(t('consoleUnavailable'));
    return;
  }
  window.open(
    `https://dash.cloudflare.com/${id}/r2/object-storage/buckets/${encodeURIComponent(bucket)}`,
    '_blank'
  );
}

/** 移动端点击动作后关闭操作菜单并执行回调。 */
function mobileAction(fn) {
  showMobileMenu.value = false;
  fn();
}

/** 调用退出接口、清除本地状态并跳转到登录页。 */
async function logout() {
  await fetch('/api/logout', { method: 'POST' });
  await router.push('/login');
}
</script>

<style scoped>
.home-page {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  background: linear-gradient(180deg, #f8fafc 0%, #eef2f7 100%);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
}
.home-bg-decor { position: absolute; border-radius: 50%; pointer-events: none; }
.decor-a { width: 460px; height: 460px; top: -220px; right: -140px; background: radial-gradient(circle, rgba(243,128,32,.10) 0%, rgba(243,128,32,0) 70%); }
.decor-b { width: 520px; height: 520px; bottom: -280px; left: -180px; background: radial-gradient(circle, rgba(37,99,235,.07) 0%, rgba(37,99,235,0) 70%); }

.mobile-only { display: none !important; }

.topbar {
  position: relative;
  z-index: 5;
  height: 60px;
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  box-shadow: 0 2px 8px rgba(15,23,42,.15);
}
.topbar-left, .topbar-right { display: flex; align-items: center; gap: 10px; }
.topbar-icon { width: 30px; height: 30px; object-fit: contain; }
.topbar-title { color: #fff; font-size: 17px; font-weight: 700; white-space: nowrap; }
.topbar-divider { width: 1px; height: 18px; background: #475569; }
.topbar-sub { color: #94a3b8; font-size: 13px; }
.topbar-btn {
  display: inline-flex; align-items: center; gap: 7px;
  background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.12);
  color: #e2e8f0; padding: 8px 12px; border-radius: 8px; font-size: 13px; cursor: pointer;
  white-space: nowrap;
}
.topbar-btn:hover { background: rgba(255,255,255,.12); }
.menu-toggle { background: none; border: none; color: #fff; padding: 6px; cursor: pointer; }
.menu-toggle svg { width: 24px; height: 24px; }
.topbar-mobile-actions { align-items: center; gap: 6px; }
.domain-check-mobile { padding: 6px !important; }
.lang-select { padding: 8px 6px; font-size: 13px; }
.lang-select option { background: #fff; color: #334155; }
.btn-compress-on { border-color: #fed7aa; background: #fff7ed; color: #c2410c; }
.compress-on-dot { width: 7px; height: 7px; border-radius: 50%; background: #f38020; }

.drawer-overlay { position: fixed; inset: 0; background: rgba(15,23,42,.5); z-index: 100; display: flex; justify-content: flex-end; }
.drawer { width: min(80vw, 320px); height: 100%; background: #fff; box-shadow: -8px 0 30px rgba(15,23,42,.2); display: flex; flex-direction: column; }
.drawer-header { display: flex; align-items: center; gap: 10px; padding: 18px 20px; background: linear-gradient(135deg,#1e293b,#0f172a); color: #fff; font-size: 16px; font-weight: 700; }
.drawer-header img { width: 28px; height: 28px; }
.drawer-close { margin-left: auto; background: none; border: none; color: #cbd5e1; font-size: 18px; cursor: pointer; }
.drawer-nav { padding: 12px 0; }
.drawer-nav button { display: flex; align-items: center; gap: 12px; width: 100%; padding: 15px 22px; border: none; background: none; color: #334155; font-size: 15px; text-align: left; cursor: pointer; }
.drawer-nav button:hover { background: #fff7ed; color: #ea580c; }

.main { position: relative; z-index: 1; max-width: 1180px; margin: 0 auto; padding: 28px 24px 48px; }
.page-heading { display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 22px; }
.page-heading h1 { margin: 0 0 6px; font-size: 26px; font-weight: 700; color: #0f172a; letter-spacing: -.02em; }
.page-heading p { margin: 0; font-size: 14px; color: #64748b; }
.stat-chips { display: flex; gap: 12px; }
.stat-chip { background: #fff; border: 1px solid #eef2f7; border-radius: 12px; padding: 10px 18px; min-width: 92px; text-align: center; box-shadow: 0 2px 6px rgba(15,23,42,.04); }
.stat-num { display: block; font-size: 22px; font-weight: 700; color: #f38020; line-height: 1.2; }
.stat-label { display: block; font-size: 12px; color: #94a3b8; margin-top: 2px; }

.content-card { position: relative; background: #fff; border: 1px solid #eef2f7; border-radius: 16px; box-shadow: 0 10px 30px rgba(15,23,42,.06); padding: 20px 22px; }
.drop-overlay { position: absolute; inset: 0; z-index: 20; display: flex; align-items: center; justify-content: center; background: rgba(255,247,237,.94); border: 2px dashed #f38020; border-radius: 16px; pointer-events: none; }
.drop-box { padding: 18px 26px; border-radius: 12px; background: #fff; color: #c2410c; font-size: 14px; font-weight: 700; box-shadow: 0 8px 24px rgba(243,128,32,.18); }
.boot-overlay { position: absolute; inset: 0; z-index: 25; display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,.86); backdrop-filter: blur(2px); }
.boot-box { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 22px 30px; border-radius: 12px; background: #fff; color: #64748b; font-size: 13px; font-weight: 600; box-shadow: 0 8px 24px rgba(15,23,42,.08); }
.boot-box .spin { width: 24px; height: 24px; animation: spin .8s linear infinite; }
.alert-error { display: flex; align-items: center; gap: 10px; background: #fef2f2; border: 1px solid #fecaca; color: #b91c1c; padding: 11px 14px; border-radius: 10px; font-size: 13px; margin-bottom: 18px; }
.alert-icon { width: 18px; height: 18px; border-radius: 50%; background: #dc2626; color: #fff; font-size: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.alert-retry { margin-left: auto; border: none; background: none; color: #b91c1c; font-size: 12px; font-weight: 600; cursor: pointer; text-decoration: underline; white-space: nowrap; }

.toolbar { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; margin-bottom: 18px; }
.toolbar-left, .toolbar-right { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.search-box { display: flex; align-items: center; gap: 7px; border: 1px solid #e2e8f0; border-radius: 8px; padding: 0 11px; background: #fff; height: 38px; }
.search-box .btn-icon { color: #94a3b8; }
.search-box input { border: none; outline: none; font-size: 13px; width: 160px; color: #334155; background: transparent; }
.search-box:focus-within { border-color: #f38020; box-shadow: 0 0 0 3px rgba(243,128,32,.1); }
.search-clear { border: none; background: none; color: #94a3b8; cursor: pointer; font-size: 12px; padding: 2px; }
.search-clear:hover { color: #dc2626; }
.sort-box { display: flex; align-items: center; gap: 4px; }
.sort-box select { height: 38px; border: 1px solid #e2e8f0; border-radius: 8px; background: #fff; color: #334155; font-size: 13px; padding: 0 8px; }
.sort-order { padding: 8px 11px; min-width: 38px; }
.search-banner { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; padding: 10px 14px; background: #fff7ed; border: 1px solid #fed7aa; border-radius: 10px; font-size: 13px; color: #9a3412; }
.search-truncated { color: #b45309; }
.search-more { padding: 6px 10px; font-size: 12px; }
.search-clear-btn { margin-left: auto; border: none; background: none; color: #c2410c; font-size: 12px; font-weight: 600; cursor: pointer; text-decoration: underline; }
.refresh-btn, .view-toggle { padding: 9px 11px; }
.btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 16px; border: 1px solid #e2e8f0; background: #fff; color: #334155; border-radius: 9px; font-size: 13px; font-weight: 600; cursor: pointer; transition: all .15s; }
.btn:hover { border-color: #cbd5e1; background: #f8fafc; }
.btn:disabled { opacity: .5; cursor: not-allowed; }
.btn-primary { background: linear-gradient(135deg,#f38020,#ea580c); border-color: #f38020; color: #fff; box-shadow: 0 4px 12px rgba(243,128,32,.25); }
.btn-primary:hover:not(:disabled) { background: linear-gradient(135deg,#ea580c,#c2410c); border-color: #ea580c; }
.upload-input { position: absolute; width: 1px; height: 1px; opacity: 0; overflow: hidden; clip: rect(0 0 0 0); }
.btn-primary:focus-within { outline: 2px solid #f38020; outline-offset: 2px; }
.btn-danger { background: #fff; border-color: #fecaca; color: #dc2626; }
.btn-danger:hover:not(:disabled) { background: #fef2f2; border-color: #fca5a5; }
.btn-icon { width: 16px; height: 16px; flex-shrink: 0; }
.count-badge { background: #dc2626; color: #fff; font-size: 11px; padding: 1px 7px; border-radius: 10px; }

.resume-banner { display: flex; align-items: center; gap: 12px; margin-bottom: 18px; padding: 12px 16px; border: 1px solid #bfdbfe; background: #eff6ff; border-radius: 12px; }
.resume-banner-text { display: flex; flex-direction: column; gap: 3px; margin-right: auto; }
.resume-banner-text strong { font-size: 13px; color: #1e40af; }
.resume-banner-text span { font-size: 12px; color: #475569; }
.upload-panel { margin-bottom: 18px; border: 1px solid #fed7aa; background: #fffbf7; border-radius: 12px; padding: 14px 16px; }
.upload-panel-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 10px; }
.upload-panel-title { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700; color: #9a3412; }
.upload-panel-title svg { width: 16px; height: 16px; }
.upload-count { font-size: 12px; font-weight: 500; color: #c2410c; background: #ffedd5; padding: 2px 8px; border-radius: 10px; }
.upload-clear { border: none; background: none; color: #ea580c; font-size: 12px; cursor: pointer; padding: 4px 0; }
.upload-clear:disabled { color: #cbd5e1; cursor: not-allowed; }
.upload-list { display: flex; flex-direction: column; gap: 8px; }
.upload-item { display: flex; align-items: flex-start; gap: 10px; background: #fff; border: 1px solid #ffedd5; border-radius: 9px; padding: 10px 12px; }
.upload-file-icon { width: 30px; height: 30px; border-radius: 8px; background: #fff7ed; color: #f38020; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.upload-file-icon svg { width: 16px; height: 16px; }
.upload-info { flex: 1; min-width: 0; }
.upload-line { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.upload-name { font-size: 13px; font-weight: 600; color: #334155; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.upload-size { font-size: 12px; color: #94a3b8; flex-shrink: 0; }
.upload-progress { height: 6px; margin: 7px 0 5px; background: #f1f5f9; border-radius: 999px; overflow: hidden; }
.upload-progress-bar { height: 100%; background: linear-gradient(90deg, #f38020, #ea580c); border-radius: 999px; transition: width .15s ease; }
.upload-status-line { font-size: 11px; color: #64748b; }
.upload-rate { display: inline-flex; align-items: center; gap: 8px; flex-shrink: 0; }
.upload-speed { color: #64748b; font-variant-numeric: tabular-nums; }
.upload-percent { color: #ea580c; font-weight: 600; font-variant-numeric: tabular-nums; }
.upload-item.is-success .upload-progress-bar { background: #16a34a; }
.upload-item.is-success .upload-status { color: #15803d; }
.upload-item.is-error .upload-progress-bar { background: #dc2626; }
.upload-item.is-error .upload-status { color: #dc2626; }
.upload-controls { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
.upload-control { border: none; background: none; color: #94a3b8; cursor: pointer; font-size: 14px; line-height: 1; padding: 2px 4px; }
.upload-control:hover { color: #ea580c; }
.upload-control:last-child:hover { color: #dc2626; }

.breadcrumb { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; font-size: 13px; position: relative; }
.bucket-trigger { display: inline-flex; align-items: center; gap: 7px; background: #fff7ed; border: 1px solid #fed7aa; color: #c2410c; padding: 8px 12px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; }
.bucket-trigger:hover { background: #ffedd5; }
.caret { font-size: 10px; }
.bucket-menu { position: absolute; top: 100%; right: 0; margin-top: 8px; z-index: 30; min-width: 200px; background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; box-shadow: 0 12px 28px rgba(15,23,42,.14); padding: 6px 0; }
.bucket-menu-title { padding: 8px 14px 6px; font-size: 11px; text-transform: uppercase; letter-spacing: .04em; color: #94a3b8; }
.bucket-menu-hint { padding: 0 14px 8px; font-size: 11px; color: #b45309; }
.bucket-object-count { flex-shrink: 0; font-size: 11px; color: #94a3b8; }
.bucket-config { border: none; background: none; color: #94a3b8; font-size: 12px; padding: 2px 6px; cursor: pointer; }
.bucket-config:hover { color: #f38020; }
.bucket-delete { margin-left: auto; border: none; background: none; color: #94a3b8; font-size: 12px; padding: 2px 6px; cursor: pointer; }
.bucket-delete:disabled { opacity: .35; cursor: not-allowed; }
.bucket-delete:hover { color: #dc2626; }
.bucket-create { width: 100%; border: none; border-top: 1px solid #f1f5f9; background: none; color: #f38020; font-size: 12px; font-weight: 600; padding: 10px 14px; text-align: left; cursor: pointer; }
.bucket-create:hover { background: #fff7ed; }
.bucket-option { display: flex; align-items: center; gap: 9px; padding: 10px 14px; cursor: pointer; font-size: 13px; color: #334155; }
.bucket-option:hover { background: #fff7ed; }
.bucket-option.active { color: #ea580c; font-weight: 600; }
.option-check { margin-left: auto; color: #f38020; }
.crumb-path { display: inline-flex; align-items: center; gap: 4px; }
.crumb-sep { color: #cbd5e1; }
.crumb-path a { color: #f38020; cursor: pointer; }
.crumb-path a:hover { text-decoration: underline; }

.table-wrap { border: 1px solid #f1f5f9; border-radius: 10px; overflow: hidden; }
table { width: 100%; border-collapse: collapse; }
th { text-align: left; padding: 12px 14px; background: #f8fafc; font-size: 11px; text-transform: uppercase; letter-spacing: .05em; color: #94a3b8; font-weight: 600; }
td { padding: 12px 14px; border-top: 1px solid #f1f5f9; font-size: 13px; color: #334155; }
tbody tr:hover td { background: #fffbf7; }
.folder-row, .object-row { cursor: pointer; }
.go-up-row .entry-name,
.go-up-row .mobile-meta { color: #94a3b8; font-weight: 500; }
.go-up-row .icon-box.folder { background: #f1f5f9; color: #94a3b8; }
.entry-row:focus-visible,
.bucket-option:focus-visible {
  outline: 2px solid #f38020;
  outline-offset: -2px;
  background: #fff7ed;
}
.entry-link:focus-visible,
.crumb-path a:focus-visible,
.action-btn:focus-visible,
.btn:focus-visible {
  outline: 2px solid #f38020;
  outline-offset: 2px;
}
.name-cell { display: flex; align-items: center; gap: 10px; min-width: 0; }
.entry-name { font-weight: 500; word-break: break-all; }
.entry-link { color: inherit; cursor: pointer; }
.entry-link:hover { color: #f38020; text-decoration: underline; }
.mobile-meta { display: none; }
.icon-box { width: 30px; height: 30px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.icon-box svg { width: 17px; height: 17px; }
.icon-box.folder { background: #fff7ed; color: #f38020; }
.icon-box.file { background: #f1f5f9; color: #94a3b8; }
.icon-box.thumb { background: #f1f5f9; overflow: hidden; padding: 0; color: #94a3b8; }
.icon-box.thumb img { width: 100%; height: 100%; object-fit: cover; }
.icon-box.thumb svg { width: 17px; height: 17px; }
.cell-muted { color: #64748b; }
.actions-head, .actions { text-align: right; white-space: nowrap; }
.action-btn { display: inline-flex; align-items: center; gap: 5px; padding: 6px 10px; font-size: 12px; border: 1px solid #e2e8f0; background: #fff; color: #475569; border-radius: 7px; margin-left: 6px; cursor: pointer; }
.action-btn svg { width: 14px; height: 14px; }
.action-btn:hover { color: #ea580c; border-color: #fed7aa; background: #fff7ed; }
.action-btn.danger:hover { color: #dc2626; border-color: #fecaca; background: #fef2f2; }
.loading-row { text-align: center; color: #64748b; padding: 40px 0; }
.loading-row .spin { width: 20px; height: 20px; animation: spin .8s linear infinite; vertical-align: middle; margin-right: 8px; }
@keyframes spin { to { transform: rotate(360deg); } }

.empty-state { text-align: center; padding: 56px 20px; }
.empty-illustration { width: 72px; height: 72px; margin: 0 auto 16px; border-radius: 18px; background: #fff7ed; color: #f38020; display: flex; align-items: center; justify-content: center; }
.empty-illustration svg { width: 36px; height: 36px; }
.empty-state p { margin: 0 0 6px; font-size: 15px; font-weight: 600; color: #334155; }
.empty-state span { font-size: 13px; color: #94a3b8; }

.entry-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 14px; padding: 16px; }
.grid-loading { grid-column: 1 / -1; display: flex; align-items: center; justify-content: center; gap: 8px; color: #64748b; font-size: 13px; padding: 40px 0; }
.grid-loading .spin { width: 20px; height: 20px; animation: spin .8s linear infinite; }
.grid-card { display: flex; flex-direction: column; border: 1px solid #eef2f7; border-radius: 12px; background: #fff; overflow: hidden; transition: border-color .15s, box-shadow .15s; }
.grid-card.object-card { cursor: pointer; }
.grid-card:hover { border-color: #fed7aa; box-shadow: 0 6px 18px rgba(243,128,32,.10); }
.grid-card:focus-visible { outline: 2px solid #f38020; outline-offset: -2px; }
.grid-card.selected { border-color: #f38020; background: #fffbf7; box-shadow: 0 0 0 2px rgba(243,128,32,.18); }
.grid-preview { position: relative; height: 120px; display: flex; align-items: center; justify-content: center; background: #f8fafc; overflow: hidden; }
.folder-card .grid-preview, .go-up-card .grid-preview { background: linear-gradient(180deg, #fff7ed, #fffbf7); }
.grid-icon { width: 56px; height: 56px; border-radius: 14px; display: flex; align-items: center; justify-content: center; }
.grid-icon svg { width: 30px; height: 30px; }
.grid-icon.folder { background: #ffedd5; color: #f38020; }
.grid-icon.file { background: #e2e8f0; color: #94a3b8; }
.go-up-card .grid-icon.folder { background: #f1f5f9; color: #94a3b8; }
.grid-thumb { width: 100%; height: 100%; }
.grid-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.grid-check { position: absolute; top: 8px; left: 8px; z-index: 2; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,.92); border: 1px solid #e2e8f0; border-radius: 6px; cursor: pointer; }
.grid-check input { display: block; margin: 0; cursor: pointer; }
.grid-info { display: flex; flex-direction: column; gap: 4px; padding: 10px 12px 6px; min-width: 0; }
.grid-name { font-size: 13px; font-weight: 600; color: #334155; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.grid-name.entry-link { color: inherit; text-decoration: none; cursor: pointer; }
.grid-name.entry-link:hover { color: #f38020; text-decoration: underline; }
.grid-meta { font-size: 11px; color: #94a3b8; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.grid-actions { display: flex; align-items: center; gap: 4px; padding: 6px 10px 10px; margin-top: auto; flex-wrap: wrap; }
.grid-actions .action-btn { margin-left: 0; padding: 5px 7px; }
.grid-actions .action-btn svg { width: 14px; height: 14px; }

.table-footer { display: flex; align-items: center; justify-content: space-between; margin-top: 16px; gap: 12px; flex-wrap: wrap; }
.footer-info { font-size: 12px; color: #94a3b8; }
.pagination { display: flex; gap: 8px; }

@media (max-width: 760px) {
  .desktop-only { display: none !important; }
  .mobile-only { display: inline-flex !important; }
  .topbar { padding: 0 16px; height: 56px; }
  .topbar-title { font-size: 16px; }
  .topbar-mobile-actions { display: flex !important; }
  .main { padding: 20px 14px 40px; }
  .page-heading { flex-direction: column; align-items: flex-start; gap: 14px; }
  .page-heading h1 { font-size: 22px; }
  .page-heading p { font-size: 13px; }
  .stat-chips { width: 100%; }
  .stat-chip { flex: 1; }
  .content-card { padding: 14px; border-radius: 12px; }
  .toolbar { flex-direction: column; align-items: stretch; gap: 10px; }
  .toolbar-left { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .toolbar-left .btn { padding: 10px 8px; font-size: 12px; }
  .toolbar-left .btn-primary { grid-column: span 2; }
  .upload-panel { padding: 12px; }
  .upload-item { padding: 9px 10px; }
  .upload-name { font-size: 12px; }
  .upload-size { font-size: 11px; }
  .toolbar-right { display: flex; flex-wrap: wrap; gap: 8px; }
  .search-box { flex: 1 1 100%; width: 100%; }
  .search-box input { width: 100%; }
  .sort-box { flex: 1 1 auto; }
  .breadcrumb { flex: 1 1 100%; }
  .search-banner { flex-wrap: wrap; }
  .bucket-menu { left: 0; right: auto; }

  table, tbody, tr, td { display: block; width: 100%; }
  thead { display: none; }
  tbody { display: flex; flex-direction: column; gap: 8px; }
  tbody tr.entry-row {
    position: relative;
    border: 1px solid #eef2f7;
    border-radius: 10px;
    padding: 12px;
    background: #fff;
  }
  tbody tr:hover td { background: transparent; }
  td { border: none; padding: 0; }
  .col-check { position: absolute; top: 14px; left: 12px; z-index: 1; width: 18px; }
  .col-check input { display: block; }
  .name-cell { padding-left: 28px; padding-right: 140px; min-height: 30px; }
  .col-size, .col-time { display: inline-block; font-size: 12px; color: #94a3b8; padding-left: 38px; margin-top: 6px; }
  .col-size::before { content: attr(data-label); }
  .col-actions { position: absolute; top: 10px; right: 10px; z-index: 2; width: auto; }
  .col-actions .action-btn { margin-left: 4px; padding: 6px; }
  .col-actions .action-btn svg { width: 16px; height: 16px; }
  .folder-row .name-cell { padding-right: 70px; }
  .folder-row .mobile-meta { display: none; }
  .entry-grid { grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 10px; padding: 10px; }
  .grid-preview { height: 100px; }
  .grid-icon { width: 46px; height: 46px; }
  .grid-icon svg { width: 26px; height: 26px; }
  .grid-actions .action-btn { padding: 5px 6px; }
  .empty-state { padding: 40px 12px; }
  .table-footer { font-size: 12px; }
}

@media (max-width: 380px) {
  .topbar { padding: 0 12px; }
  .name-cell { padding-right: 124px; }
  .folder-row .name-cell { padding-right: 62px; }
  .col-actions .action-btn { padding: 5px; margin-left: 2px; }
  .upload-panel { padding: 10px; }
  .upload-count { display: none; }
}
</style>
