package com.remindly.tag;

import com.remindly.common.ResourceNotFoundException;
import com.remindly.tag.dto.TagRequest;
import com.remindly.tag.dto.TagResponse;
import com.remindly.user.User;
import com.remindly.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TagService {

    private final TagRepository tagRepository;
    private final UserRepository userRepository;

    public TagService(TagRepository tagRepository, UserRepository userRepository) {
        this.tagRepository = tagRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public TagResponse create(Long userId, TagRequest request) {
        String name = request.name().trim().toLowerCase();
        if (tagRepository.existsByUserIdAndNameIgnoreCase(userId, name)) {
            throw new IllegalArgumentException("Tag already exists");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return TagResponse.from(tagRepository.save(new Tag(user, name)));
    }

    @Transactional(readOnly = true)
    public List<TagResponse> list(Long userId) {
        return tagRepository.findAllByUserIdOrderByNameAsc(userId)
                .stream()
                .map(TagResponse::from)
                .toList();
    }

    @Transactional
    public TagResponse update(Long userId, Long id, TagRequest request) {
        Tag tag = findOwned(userId, id);
        String name = request.name().trim().toLowerCase();
        if (!tag.getName().equalsIgnoreCase(name)
                && tagRepository.existsByUserIdAndNameIgnoreCase(userId, name)) {
            throw new IllegalArgumentException("Tag already exists");
        }
        tag.setName(name);
        return TagResponse.from(tagRepository.save(tag));
    }

    @Transactional
    public void delete(Long userId, Long id) {
        tagRepository.delete(findOwned(userId, id));
    }

    private Tag findOwned(Long userId, Long id) {
        return tagRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Tag not found"));
    }
}
