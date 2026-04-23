package com.mrpc.plaza_central.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mrpc.plaza_central.model.Producto;
import com.mrpc.plaza_central.repository.ProductoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Service;

import java.io.File;
import java.util.List;

@Service
public class ProductoService implements CommandLineRunner {

    @Autowired
    private ProductoRepository repository;

    private final String FILE_PATH = "productos_backup.json";
    
    // Configuración CLAVE para evitar bloqueos por cambios de diseño
    private final ObjectMapper mapper = new ObjectMapper()
            .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);

    @Override
    public void run(String... args) throws Exception {
        File archivoJson = new File(FILE_PATH);
        repository.deleteAll(); // Limpiar H2 al iniciar

        try {
            if (archivoJson.exists() && archivoJson.length() > 0) {
                List<Producto> guardados = mapper.readValue(archivoJson, new TypeReference<List<Producto>>(){});
                
                // 🔥 SOLUCIÓN: Limpiar los IDs para evitar error de entidad "Detached"
                for (Producto p : guardados) {
                    p.setId(null);
                }
                
                repository.saveAll(guardados);
                System.out.println("✅ Productos restaurados desde " + FILE_PATH);
            } else {
                respaldar(); 
            }
        } catch (Exception e) {
            System.err.println("⚠️ Error restaurando productos: " + e.getMessage());
            e.printStackTrace();
            respaldar(); 
        }
    }

    public List<Producto> obtenerTodos() {
        return repository.findAll();
    }

    public Producto obtenerPorId(Long id) {
        return repository.findById(id).orElseThrow(() -> new RuntimeException("Producto no encontrado"));
    }

    public Producto guardarProducto(Producto producto) {
        Producto p = repository.save(producto);
        respaldar();
        return p;
    }

    public void eliminarProducto(Long id) {
        repository.deleteById(id);
        respaldar();
    }

    public void respaldar() {
        try {
            mapper.writerWithDefaultPrettyPrinter().writeValue(new File(FILE_PATH), repository.findAll());
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}