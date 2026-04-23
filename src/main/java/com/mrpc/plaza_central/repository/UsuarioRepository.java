package com.mrpc.plaza_central.repository;

import com.mrpc.plaza_central.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    // Spring crea la consulta SQL automáticamente con este nombre de método
    Optional<Usuario> findByUsernameAndPassword(String username, String password);
}