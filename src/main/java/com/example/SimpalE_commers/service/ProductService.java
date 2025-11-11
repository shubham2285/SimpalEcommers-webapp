package com.example.SimpalE_commers.service;

import com.example.SimpalE_commers.model.Product;
import com.example.SimpalE_commers.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ProductService {

    private final ProductRepository repo;

    public ProductService(ProductRepository repo) {
        this.repo = repo;
    }

    public List<Product> findAll() {
        return repo.findAll();
    }

    public Optional<Product> findById(Long id) {
        return repo.findById(id);
    }

    public List<Product> findByCategoryId(Long categoryId) {
        return repo.findByCategoryId(categoryId);
    }

    public Product save(Product p) {
        return repo.save(p);
    }

    public void deleteById(Long id) {
        repo.deleteById(id);
    }
}
