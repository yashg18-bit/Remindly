package com.remindly.resource;

import com.remindly.category.CategoryRepository;
import com.remindly.common.PageResponse;
import com.remindly.common.ResourceNotFoundException;
import com.remindly.domain.Priority;
import com.remindly.domain.ResourceStatus;
import com.remindly.domain.ResourceType;
import com.remindly.resource.dto.CreateResourceRequest;
import com.remindly.resource.dto.ResourceResponse;
import com.remindly.resource.dto.UpdateResourceRequest;
import com.remindly.user.User;
import com.remindly.user.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
public class ResourceService {

    private final ResourceRepository resourceRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;

    public ResourceService(
            ResourceRepository resourceRepository,
            UserRepository userRepository,
            CategoryRepository categoryRepository
    ) {
        this.resourceRepository = resourceRepository;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
    }

    @Transactional
    public ResourceResponse create(Long userId, CreateResourceRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        validateCategoryOwnership(userId, request.categoryId());

        Resource resource = new Resource(user, request.title().trim());
        resource.setDescription(request.description());
        resource.setUrl(request.url());
        resource.setType(request.type() != null ? request.type() : ResourceType.LINK);
        resource.setStatus(request.status() != null ? request.status() : ResourceStatus.SAVED);
        resource.setPriority(request.priority() != null ? request.priority() : Priority.MEDIUM);
        resource.setCategoryId(request.categoryId());
        resource.setNotes(request.notes());
        resource.setDeadline(request.deadline());

        return ResourceResponse.from(resourceRepository.save(resource));
    }

    @Transactional(readOnly = true)
    public PageResponse<ResourceResponse> list(
            Long userId,
            String q,
            ResourceStatus status,
            Priority priority,
            ResourceType type,
            Long categoryId,
            Boolean favorite,
            Boolean archived,
            Boolean deleted,
            Pageable pageable
    ) {
        Specification<Resource> spec = ResourceSpecifications.ownedBy(userId);
        if (Boolean.TRUE.equals(deleted)) {
            spec = spec.and(ResourceSpecifications.deleted());
        } else {
            spec = spec.and(ResourceSpecifications.notDeleted());
            spec = spec.and(ResourceSpecifications.archived(Boolean.TRUE.equals(archived)));
        }
        if (favorite != null) {
            spec = spec.and(ResourceSpecifications.favorite(favorite));
        }
        if (status != null) {
            spec = spec.and(ResourceSpecifications.hasStatus(status));
        }
        if (priority != null) {
            spec = spec.and(ResourceSpecifications.hasPriority(priority));
        }
        if (type != null) {
            spec = spec.and(ResourceSpecifications.hasType(type));
        }
        if (categoryId != null) {
            spec = spec.and(ResourceSpecifications.hasCategory(categoryId));
        }
        if (q != null && !q.isBlank()) {
            spec = spec.and(ResourceSpecifications.matchesQuery(q));
        }

        Page<ResourceResponse> page = resourceRepository.findAll(spec, pageable).map(ResourceResponse::from);
        return PageResponse.from(page);
    }

    @Transactional(readOnly = true)
    public ResourceResponse getById(Long userId, Long id) {
        return ResourceResponse.from(findOwned(userId, id));
    }

    @Transactional
    public ResourceResponse update(Long userId, Long id, UpdateResourceRequest request) {
        Resource resource = findOwned(userId, id);
        validateCategoryOwnership(userId, request.categoryId());

        resource.setTitle(request.title().trim());
        resource.setDescription(request.description());
        resource.setUrl(request.url());
        if (request.type() != null) {
            resource.setType(request.type());
        }
        if (request.status() != null) {
            resource.setStatus(request.status());
        }
        if (request.priority() != null) {
            resource.setPriority(request.priority());
        }
        resource.setCategoryId(request.categoryId());
        resource.setNotes(request.notes());
        resource.setDeadline(request.deadline());
        return ResourceResponse.from(resourceRepository.save(resource));
    }

    @Transactional
    public ResourceResponse updateStatus(Long userId, Long id, ResourceStatus status) {
        Resource resource = findOwned(userId, id);
        resource.setStatus(status);
        return ResourceResponse.from(resourceRepository.save(resource));
    }

    @Transactional
    public ResourceResponse updatePriority(Long userId, Long id, Priority priority) {
        Resource resource = findOwned(userId, id);
        resource.setPriority(priority);
        return ResourceResponse.from(resourceRepository.save(resource));
    }

    @Transactional
    public ResourceResponse toggleFavorite(Long userId, Long id) {
        Resource resource = findOwned(userId, id);
        resource.setFavorite(!resource.isFavorite());
        return ResourceResponse.from(resourceRepository.save(resource));
    }

    @Transactional
    public ResourceResponse setArchived(Long userId, Long id, boolean archived) {
        Resource resource = findOwned(userId, id);
        resource.setArchived(archived);
        return ResourceResponse.from(resourceRepository.save(resource));
    }

    @Transactional
    public void softDelete(Long userId, Long id) {
        Resource resource = findOwned(userId, id);
        resource.setDeletedAt(Instant.now());
        resourceRepository.save(resource);
    }

    @Transactional
    public ResourceResponse restore(Long userId, Long id) {
        Resource resource = findOwned(userId, id);
        resource.setDeletedAt(null);
        resource.setArchived(false);
        return ResourceResponse.from(resourceRepository.save(resource));
    }

    private void validateCategoryOwnership(Long userId, Long categoryId) {
        if (categoryId != null && categoryRepository.findByIdAndUserId(categoryId, userId).isEmpty()) {
            throw new ResourceNotFoundException("Category not found");
        }
    }

    private Resource findOwned(Long userId, Long id) {
        return resourceRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Resource not found"));
    }
}
