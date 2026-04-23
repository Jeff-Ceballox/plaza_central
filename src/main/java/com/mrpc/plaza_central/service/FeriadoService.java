package com.mrpc.plaza_central.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mrpc.plaza_central.model.Feriado;
import com.mrpc.plaza_central.repository.FeriadoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Service;

import java.io.File;
import java.util.List;

@Service
public class FeriadoService implements CommandLineRunner {

    @Autowired
    private FeriadoRepository repository;

    private final String FILE_PATH = "feriados_backup.json";
    
    // Configuración CLAVE para la lectura flexible
    private final ObjectMapper mapper = new ObjectMapper()
            .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);

    @Override
    public void run(String... args) throws Exception {
        File archivoJson = new File(FILE_PATH);
        repository.deleteAll(); 

        try {
            if (archivoJson.exists() && archivoJson.length() > 0) {
                List<Feriado> feriadosGuardados = mapper.readValue(archivoJson, new TypeReference<List<Feriado>>(){});
                
                // 🔥 SOLUCIÓN: Limpiar los IDs 
                for (Feriado f : feriadosGuardados) {
                    f.setId(null);
                }
                
                repository.saveAll(feriadosGuardados);
                System.out.println("✅ Feriados restaurados desde " + FILE_PATH);
            } else {
                respaldar();
            }
        } catch (Exception e) {
            System.err.println("⚠️ Error restaurando feriados: " + e.getMessage());
            e.printStackTrace();
            respaldar(); 
        }
    }

    public List<Feriado> listar() { 
        return repository.findAll(); 
    }

    public Feriado guardar(Feriado feriado) {
        Feriado guardado = repository.save(feriado);
        respaldar();
        return guardado;
    }

    private void respaldar() {
        try {
            mapper.writerWithDefaultPrettyPrinter().writeValue(new File(FILE_PATH), repository.findAll());
        } catch (Exception e) { 
            e.printStackTrace(); 
        }
    }
}