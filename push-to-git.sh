#!/bin/bash

# Xolab Dev Server Version Manager
# Automatically increments version and pushes changes to Git

set -e  # Exit on any error

# Project root = directory containing this script (works when script lives in repo root)
cd "$(cd "$(dirname "$0")" && pwd)"



# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Version file
VERSION_FILE="VERSION"
TAG_PREFIX="v"

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Load environment variables from .env.local if it exists
if [ -f ".env.local" ]; then
    print_status "Loading environment variables from .env.local..."
    # Use a more robust method to load environment variables
    set -a  # automatically export all variables
    source .env.local
    set +a  # stop automatically exporting
    print_success "Environment variables loaded successfully!"
fi

# Function to get current version
get_current_version() {
    if [ -f "$VERSION_FILE" ]; then
        cat "$VERSION_FILE"
    else
        echo "0.1.0"  # Default starting version
    fi
}

# Function to increment version
increment_version() {
    local version_type="$1"
    local current_version=$(get_current_version)
    
    # Parse version components
    IFS='.' read -ra VERSION_PARTS <<< "$current_version"
    local major="${VERSION_PARTS[0]:-0}"
    local minor="${VERSION_PARTS[1]:-0}"
    local patch="${VERSION_PARTS[2]:-0}"
    
    case "$version_type" in
        "major")
            major=$((major + 1))
            minor=0
            patch=0
            ;;
        "minor")
            minor=$((minor + 1))
            patch=0
            ;;
        "patch"|*)
            patch=$((patch + 1))
            ;;
    esac
    
    echo "$major.$minor.$patch"
}

# Function to create version file
create_version_file() {
    local version="$1"
    echo "$version" > "$VERSION_FILE"
    print_status "Created version file with version: $version"
}

# Function to update version file
update_version_file() {
    local new_version="$1"
    echo "$new_version" > "$VERSION_FILE"
    print_status "Updated version to: $new_version"
}

# Function to show usage
show_usage() {
    echo "Usage: $0 [OPTIONS] [COMMIT_MESSAGE]"
    echo ""
    echo "Options:"
    echo "  -m, --major     Increment major version (x.0.0)"
    echo "  -i, --minor     Increment minor version (0.x.0)"
    echo "  -p, --patch     Increment patch version (0.0.x) [default]"
    echo "  -s, --show      Show current version"
    echo "  -h, --help      Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 -p 'Fix database schema issues'     # Increment patch version"
    echo "  $0 -i 'Add new API endpoints'           # Increment minor version"
    echo "  $0 -m 'Breaking changes'                # Increment major version"
    echo "  $0 'Quick fix'                          # Default patch increment"
}

# Parse command line arguments
VERSION_TYPE="patch"
COMMIT_MESSAGE=""

while [[ $# -gt 0 ]]; do
    case $1 in
        -m|--major)
            VERSION_TYPE="major"
            shift
            ;;
        -i|--minor)
            VERSION_TYPE="minor"
            shift
            ;;
        -p|--patch)
            VERSION_TYPE="patch"
            shift
            ;;
        -s|--show)
            print_status "Current version: $(get_current_version)"
            exit 0
            ;;
        -h|--help)
            show_usage
            exit 0
            ;;
        -*)
            print_error "Unknown option: $1"
            show_usage
            exit 1
            ;;
        *)
            COMMIT_MESSAGE="$1"
            shift
            ;;
    esac
done

# Check if we're in a git repository (clear errors: missing .git vs broken git)
REPO_ROOT="$(pwd)"
if [ ! -e ".git" ]; then
    print_error "No Git repository here: missing .git in ${REPO_ROOT}"
    print_status "Fix: run  git init  in this folder, or re-clone/copy the project including the hidden .git directory."
    exit 1
fi
if ! _git_err="$(git rev-parse --git-dir 2>&1)"; then
    print_error "The git command failed in ${REPO_ROOT} (this is not always \"not a repo\")."
    echo -e "${RED}${_git_err}${NC}"
    print_status "On macOS, install/repair Command Line Tools:  xcode-select --install"
    exit 1
fi

# Function to set correct remote origin for xolab-dev-server
set_correct_remote() {
    if [ -z "$NEXT_APP_REPO_URL" ]; then
        print_error "NEXT_APP_REPO_URL environment variable is not set!"
        exit 1
    fi
    
    local base_remote="${NEXT_APP_REPO_URL}.git"
    local expected_remote="$base_remote"
    
    # If GITHUB_TOKEN is set, use it for authentication
    if [ -n "$GITHUB_TOKEN" ]; then
        # Extract username and repo from URL
        if [[ "$base_remote" =~ https://github.com/([^/]+)/([^/]+)\.git ]]; then
            local username="${BASH_REMATCH[1]}"
            local repo="${BASH_REMATCH[2]}"
            expected_remote="https://${username}:${GITHUB_TOKEN}@github.com/${username}/${repo}.git"
            print_status "Using GitHub token for authentication"
        fi
    fi
    
    local current_remote=""
    if git remote get-url origin >/dev/null 2>&1; then
        current_remote=$(git remote get-url origin)
    fi

    # set-url only works if origin exists; fresh git init needs remote add
    if [ -z "$current_remote" ]; then
        print_status "Adding remote origin (none yet): ${base_remote}"
        git remote add origin "$expected_remote"
        print_success "Remote origin added!"
        return
    fi

    if [ -n "$GITHUB_TOKEN" ]; then
        if [[ "$current_remote" =~ https://[^:]+:[^@]+@github.com ]]; then
            if [ "$current_remote" != "$expected_remote" ]; then
                print_status "Updating remote origin with token..."
                git remote set-url origin "$expected_remote"
                print_success "Remote origin updated with token!"
            else
                print_status "Remote origin is already configured with token: ${base_remote}"
            fi
        else
            print_status "Setting remote origin with token: ${base_remote}"
            git remote set-url origin "$expected_remote"
            print_success "Remote origin updated with token!"
        fi
    else
        local normalized_current=$(echo "$current_remote" | sed 's|https://[^@]*@github.com|https://github.com|')
        if [ "$normalized_current" != "$base_remote" ]; then
            print_status "Setting remote origin to: ${base_remote}"
            git remote set-url origin "$base_remote"
            print_success "Remote origin updated successfully!"
        else
            print_status "Remote origin is already correct: ${base_remote}"
        fi
    fi
}

# Set correct remote origin
set_correct_remote

# Check if there are changes to commit
if git diff-index --quiet HEAD --; then
    print_warning "No changes to commit. Working directory is clean."
    exit 0
fi

# Get current version and increment
CURRENT_VERSION=$(get_current_version)
NEW_VERSION=$(increment_version "$VERSION_TYPE")

print_status "Current version: $CURRENT_VERSION"
print_status "Incrementing $VERSION_TYPE version..."
print_status "New version: $NEW_VERSION"

# Ask user if they want to write a commit message (only if not provided via command line)
if [ -z "$COMMIT_MESSAGE" ]; then
    echo ""
    read -p "$(echo -e ${YELLOW}Do you want to write a custom commit message? [y/N]: ${NC})" -n 1 -r
    echo ""
    
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo ""
        read -p "$(echo -e ${BLUE}Enter your commit message: ${NC})" COMMIT_MESSAGE
        echo ""
        
        if [ -z "$COMMIT_MESSAGE" ]; then
            print_warning "No commit message provided. Using default message."
            COMMIT_MESSAGE="Update to version $NEW_VERSION"
        else
            print_success "Using custom commit message: $COMMIT_MESSAGE"
        fi
    else
        COMMIT_MESSAGE="Update to version $NEW_VERSION"
        print_status "Using default commit message: $COMMIT_MESSAGE"
    fi
fi

# Add all changes (excluding the version file for now)
print_status "Adding changes to git (excluding version file)..."
git add -A
git reset HEAD "$VERSION_FILE"  # Unstage the version file temporarily

# Check if there are actual changes to commit (excluding the version file)
if git diff --cached --quiet; then
    print_warning "No changes to commit (excluding version file). Skipping commit step."
    SKIP_COMMIT=true
else
    SKIP_COMMIT=false
    # Commit changes with current version
    print_status "Committing changes..."
    git commit -m "$COMMIT_MESSAGE (version $CURRENT_VERSION)"
fi

# Create and push tag for CURRENT version (not the new one)
CURRENT_TAG_NAME="${TAG_PREFIX}${CURRENT_VERSION}"

# Only create tag if we actually committed changes
if [ "$SKIP_COMMIT" = false ]; then
    # Check if tag already exists locally and delete it if it does
    if git tag -l "$CURRENT_TAG_NAME" | grep -q "^$CURRENT_TAG_NAME$"; then
        print_warning "Tag $CURRENT_TAG_NAME already exists locally. Deleting old tag..."
        git tag -d "$CURRENT_TAG_NAME"
    fi

    # Create tag for current version
    print_status "Creating tag for current version: $CURRENT_TAG_NAME"
    git tag "$CURRENT_TAG_NAME"
else
    print_warning "Skipping tag creation since no changes were committed."
fi

# Now update the version file to the new version
print_status "Updating version file to: $NEW_VERSION"
update_version_file "$NEW_VERSION"

# Commit the version update
print_status "Committing version update..."
git add "$VERSION_FILE"
git commit -m "Bump version to $NEW_VERSION"

# Push changes and tags
print_status "Pushing changes to remote..."
git push origin main

# Only push tags if we actually created one
if [ "$SKIP_COMMIT" = false ]; then
    print_status "Pushing tags to remote..."

    # Check if tag already exists remotely and delete it if it does
    if git ls-remote --tags origin | grep -q "refs/tags/$CURRENT_TAG_NAME"; then
        print_warning "Tag $CURRENT_TAG_NAME already exists remotely. Deleting old remote tag..."
        git push origin ":refs/tags/$CURRENT_TAG_NAME" 2>/dev/null || true
    fi

    git push origin "$CURRENT_TAG_NAME"
else
    print_warning "Skipping tag push since no tag was created."
fi

if [ "$SKIP_COMMIT" = false ]; then
    print_success "Successfully pushed version $CURRENT_VERSION to remote repository!"
    print_status "Tag: $CURRENT_TAG_NAME"
else
    print_success "Successfully updated version to $NEW_VERSION (no changes to commit)"
fi
print_status "Commit: $(git rev-parse --short HEAD)"

# Show the repository URL
print_status "Repository: $NEXT_APP_REPO_URL"
