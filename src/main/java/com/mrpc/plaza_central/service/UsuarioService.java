package com.mrpc.plaza_central.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mrpc.plaza_central.model.Usuario;
import com.mrpc.plaza_central.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.IOException;
import java.util.Arrays;
import java.util.List;

@Service
public class UsuarioService implements CommandLineRunner {

    @Autowired
    private UsuarioRepository usuarioRepository;

    private final String FILE_PATH = "usuarios_backup.json";
    
    // Configuración CLAVE: Ignorar campos viejos que ya no existan en la clase
    private final ObjectMapper mapper = new ObjectMapper()
            .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);

    @Override
    public void run(String... args) throws Exception {
        File archivoJson = new File(FILE_PATH);
        usuarioRepository.deleteAll(); // Limpiamos H2

        try {
            if (archivoJson.exists() && archivoJson.length() > 0) {
                List<Usuario> usuariosGuardados = mapper.readValue(archivoJson, new TypeReference<List<Usuario>>(){});
                
                // 🔥 SOLUCIÓN: Limpiar los IDs para que JPA los acepte como nuevos
                for (Usuario u : usuariosGuardados) {
                    u.setId(null); 
                }
                
                usuarioRepository.saveAll(usuariosGuardados);
                System.out.println("✅ Usuarios restaurados desde " + FILE_PATH);
            } else {
                crearUsuariosPorDefecto();
            }
        } catch (Exception e) {
            System.err.println("⚠️ Error restaurando usuarios: " + e.getMessage());
            e.printStackTrace(); // Esto nos mostrará el error real si pasa algo más
            crearUsuariosPorDefecto(); 
        }
    }
    
    private void crearUsuariosPorDefecto() {
        List<Usuario> iniciales = Arrays.asList(
            new Usuario("admin", "1234", "ADMIN"),
            new Usuario("vendedor", "1234", "COMERCIANTE")
        );
        usuarioRepository.saveAll(iniciales);
        actualizarRespaldoJson();
        System.out.println("✅ Archivo " + FILE_PATH + " regenerado con usuarios por defecto.");
    }

    public Usuario registrarNuevoUsuario(Usuario usuario) {
        Usuario guardado = usuarioRepository.save(usuario);
        actualizarRespaldoJson(); 
        return guardado;
    }

    private void actualizarRespaldoJson() {
        try {
            List<Usuario> todosLosUsuarios = usuarioRepository.findAll();
            mapper.writerWithDefaultPrettyPrinter().writeValue(new File(FILE_PATH), todosLosUsuarios);
        } catch (IOException e) {
            System.err.println("❌ Error al escribir el JSON: " + e.getMessage());
        }
    }
}