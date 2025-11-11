package com.example.SimpalE_commers;

import com.example.SimpalE_commers.model.Category;
import com.example.SimpalE_commers.model.Product;
import com.example.SimpalE_commers.repository.CategoryRepository;
import com.example.SimpalE_commers.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class SimpalECommersApplication {
	public static void main(String[] args) {
		SpringApplication.run(SimpalECommersApplication.class, args);
	}

	@Bean
	public CommandLineRunner demoData(CategoryRepository categoryRepository, ProductRepository productRepository) {
		return args -> {
			if (categoryRepository.count() == 0) {
				Category c1 = new Category();
				c1.setName("Electronics");
				categoryRepository.save(c1);

				Category c2 = new Category();
				c2.setName("Books");
				categoryRepository.save(c2);

				Product p1 = new Product();
				p1.setName("Wireless Headphones");
				p1.setDescription("Noise-cancelling over-ear headphones");
				p1.setPrice(1999.0);
				p1.setImageUrl("https://images.unsplash.com/photo-1511379938547-c1f69419868d");
				p1.setCategory(c1);
				productRepository.save(p1);

				Product p2 = new Product();
				p2.setName("Java Programming Book");
				p2.setDescription("Complete Java guide for beginners");
				p2.setPrice(599.0);
				p2.setImageUrl("https://images.unsplash.com/photo-1512820790803-83ca734da794");
				p2.setCategory(c2);
				productRepository.save(p2);
			}
		};
	}
}
